@echo off
chcp 65001 >nul
setlocal
set "_SRA_BAT_SELF=%~f0"
set "_SRA_BAT_ARGS=%*"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:_SRA_BAT_SELF,[Text.UTF8Encoding]::new($false)); $m='#'+'__PS_BODY__'; $i=$s.IndexOf($m); & ([scriptblock]::Create($s.Substring($i+$m.Length)))"
exit /b %ERRORLEVEL%
#__PS_BODY__
[Console]::InputEncoding  = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$OutputEncoding           = [System.Text.UTF8Encoding]::new($false)

# 所有路径相对脚本所在目录解析，无本机绝对路径依赖，且不含末尾反斜杠
$DeployDir = Split-Path -Parent $env:_SRA_BAT_SELF
$EnvFile   = Join-Path $DeployDir '.env'

$NoPause = $false
$rawArgs = if ($env:_SRA_BAT_ARGS) { $env:_SRA_BAT_ARGS } else { '' }
foreach ($arg in ($rawArgs -split '\s+' | Where-Object { $_ -ne '' })) {
    if ($arg.ToLowerInvariant() -eq '--no-pause') {
        $NoPause = $true
    }
}

function Finish-Script {
    param([int]$ExitCode)
    if (-not $NoPause) {
        Write-Host ''
        Write-Host '按任意键结束脚本 . . .'
        & cmd /c 'pause >nul'
    }
    exit $ExitCode
}

function Stop-LayerGracefully {
    param([string[]]$Services)

    $ids = @(& docker compose ps -q --status running @Services 2>$null | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
    if ($ids.Count -eq 0) {
        Write-Host '      [SKIP] 该层无运行中的容器'
        return $true
    }

    $startAt = Get-Date
    $tracked = @{}
    foreach ($id in $ids) {
        $name = (& docker inspect --format '{{.Name}}' $id 2>$null | Out-String).Trim().TrimStart('/')
        $tracked[$id] = @{ Name = $name; Done = $false }
    }

    & docker update --restart=no @ids | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host '      [ERROR] 关闭容器自动重启策略失败'
        return $false
    }

    & docker kill --signal=SIGTERM @ids | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host '      [ERROR] 发送 SIGTERM 停服信号失败'
        return $false
    }

    $lastReportSec = 0
    while ($true) {
        $pending = @()
        foreach ($id in $ids) {
            if ($tracked[$id].Done) { continue }
            $info     = (& docker inspect --format '{{.State.Status}}|{{.State.ExitCode}}' $id 2>$null | Out-String).Trim()
            $parts    = $info.Split('|')
            $status   = if ($parts.Count -ge 1) { $parts[0] } else { '' }
            $exitCode = if ($parts.Count -ge 2) { $parts[1] } else { '' }
            if ($status -eq '' -or $status -eq 'exited' -or $status -eq 'dead' -or $status -eq 'created') {
                $tracked[$id].Done = $true
                $elapsed = [math]::Round(((Get-Date) - $startAt).TotalSeconds, 1)
                Write-Host ("      [OK] $($tracked[$id].Name) 已停止 (exitCode=$exitCode, 耗时 ${elapsed}s)")
            } else {
                $pending += $tracked[$id].Name
            }
        }
        if ($pending.Count -eq 0) { return $true }
        $elapsedSec = [int][math]::Floor(((Get-Date) - $startAt).TotalSeconds)
        if ($elapsedSec -ge $lastReportSec + 5) {
            $lastReportSec = $elapsedSec
            Write-Host ("      [WAIT] 仍在等待优雅退出: $($pending -join ', ') (已等待 ${elapsedSec}s)...")
        }
        Start-Sleep -Milliseconds 500
    }
}

if (-not (Test-Path -LiteralPath $EnvFile)) {
    Write-Host "[ERROR] 未找到环境变量文件: `"$EnvFile`""
    Finish-Script 1
}

Push-Location -LiteralPath $DeployDir
try {
    Write-Host '============================================================'
    Write-Host '  SimpleRustActor 集群有序优雅停服（按服务依赖逆序）'
    Write-Host '  顺序: portal/insight -> game/room -> center -> infra'
    Write-Host '  策略: 仅发送 SIGTERM 并等待进程彻底退出，严禁超时 SIGKILL 强杀'
    Write-Host '============================================================'
    Write-Host ''

    Write-Host '[1/5] 停止入口服与运维服（portal / insight），切断外部新流量...'
    if (-not (Stop-LayerGracefully -Services @('portal', 'insight'))) { Finish-Script 1 }

    Write-Host '[2/5] 停止业务节点（game1-2 / room1-2），等待玩家存盘与会话清理...'
    if (-not (Stop-LayerGracefully -Services @('game1', 'game2', 'room1', 'room2'))) { Finish-Script 1 }

    Write-Host '[3/5] 停止中心服（center），等待 Actor 排空与 Nacos 注销...'
    if (-not (Stop-LayerGracefully -Services @('center'))) { Finish-Script 1 }

    Write-Host '[4/5] 停止底层基础设施（rnacos / redis / mongodb），等待持久化落盘完成...'
    if (-not (Stop-LayerGracefully -Services @('rnacos', 'redis', 'mongodb'))) { Finish-Script 1 }

    Write-Host '[5/5] 清理已停止的容器与默认网络...'
    & docker compose down --remove-orphans
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] Docker Compose 清理容器与网络失败'
        Finish-Script 1
    }
} finally {
    Pop-Location
}

Write-Host ''
Write-Host '[SUCCESS] 集群已按依赖逆序全部优雅停止并完成清理！'
Finish-Script 0
