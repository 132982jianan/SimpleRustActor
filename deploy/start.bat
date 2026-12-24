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
$RootDir   = Split-Path -Parent $DeployDir
$EnvFile   = Join-Path $DeployDir '.env'
$TargetDir = Join-Path $DeployDir 'data\gameserver'

$SkipBuild = $false
$NoPause   = $false
$rawArgs   = if ($env:_SRA_BAT_ARGS) { $env:_SRA_BAT_ARGS } else { '' }
foreach ($arg in ($rawArgs -split '\s+' | Where-Object { $_ -ne '' })) {
    switch ($arg.ToLowerInvariant()) {
        '--skip-build' { $SkipBuild = $true }
        '--no-build'   { $SkipBuild = $true }
        '--no-pause'   { $NoPause   = $true }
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

function Wait-Infra {
    param([hashtable]$EnvMap)
    $deadline = (Get-Date).AddSeconds(90)
    $mongoOk  = $false
    $redisOk  = $false
    $rnacosOk = $false
    $redisPort      = [int]$EnvMap['HOST_PORT_REDIS']
    $rnacosHttpPort = [int]$EnvMap['HOST_PORT_RNACOS_HTTP']
    $rnacosGrpcPort = [int]$EnvMap['HOST_PORT_RNACOS_GRPC']

    while ((Get-Date) -lt $deadline) {
        if (-not $mongoOk) {
            $out = (& docker compose exec -T mongodb mongo --port 37017 --quiet --eval 'db.runCommand({ ping: 1 }).ok' 2>$null | Out-String).Trim()
            if ($LASTEXITCODE -eq 0 -and $out -eq '1') {
                $mongoOk = $true
                Write-Host '      [OK] mongodb 已就绪'
            }
        }
        if (-not $redisOk) {
            try {
                $c  = New-Object System.Net.Sockets.TcpClient
                $ar = $c.BeginConnect('127.0.0.1', $redisPort, $null, $null)
                if ($ar.AsyncWaitHandle.WaitOne(500)) {
                    $c.EndConnect($ar)
                    $redisOk = $true
                    Write-Host '      [OK] redis 已就绪'
                }
                $c.Close()
            } catch {}
        }
        if (-not $rnacosOk) {
            try {
                $c1  = New-Object System.Net.Sockets.TcpClient
                $ar1 = $c1.BeginConnect('127.0.0.1', $rnacosHttpPort, $null, $null)
                $c2  = New-Object System.Net.Sockets.TcpClient
                $ar2 = $c2.BeginConnect('127.0.0.1', $rnacosGrpcPort, $null, $null)
                if ($ar1.AsyncWaitHandle.WaitOne(500) -and $ar2.AsyncWaitHandle.WaitOne(500)) {
                    $c1.EndConnect($ar1)
                    $c2.EndConnect($ar2)
                    $rnacosOk = $true
                    Write-Host '      [OK] rnacos 已就绪'
                }
                $c1.Close()
                $c2.Close()
            } catch {}
        }
        if ($mongoOk -and $redisOk -and $rnacosOk) { return $true }
        Start-Sleep -Seconds 2
    }
    Write-Host ("      [TIMEOUT] mongo=$mongoOk redis=$redisOk rnacos=$rnacosOk")
    return $false
}

function Wait-TcpPorts {
    param(
        [array]$Targets,
        [int]$TimeoutSec
    )
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        $all = $true
        foreach ($t in $Targets) {
            if ($t.Ready) { continue }
            try {
                $c  = New-Object System.Net.Sockets.TcpClient
                $ar = $c.BeginConnect('127.0.0.1', $t.Port, $null, $null)
                if ($ar.AsyncWaitHandle.WaitOne(400)) {
                    $c.EndConnect($ar)
                    $t.Ready = $true
                    Write-Host ("      [OK] $($t.Name) (:$($t.Port)) 已就绪")
                }
                $c.Close()
            } catch {}
            if (-not $t.Ready) { $all = $false }
        }
        if ($all) { return $true }
        Start-Sleep -Seconds 1
    }
    $pending = ($Targets | Where-Object { -not $_.Ready } | ForEach-Object { "$($_.Name):$($_.Port)" }) -join ', '
    Write-Host ("      [TIMEOUT] 未就绪节点: $pending")
    return $false
}

function Wait-PortalAndInsight {
    param(
        [hashtable]$EnvMap,
        [int]$TimeoutSec
    )
    $deadline    = (Get-Date).AddSeconds($TimeoutSec)
    $insightOk   = $false
    $portalOk    = $false
    $lastSummary = ''
    $insightPort = $EnvMap['HOST_PORT_INSIGHT']
    $portalPort  = $EnvMap['HOST_PORT_PORTAL']

    while ((Get-Date) -lt $deadline) {
        if (-not $insightOk) {
            try {
                $r = Invoke-WebRequest -Uri "http://127.0.0.1:$insightPort/api/game-time" -UseBasicParsing -TimeoutSec 2
                if ($r.StatusCode -eq 200) {
                    $insightOk = $true
                    Write-Host '      [OK] insight 已就绪'
                }
            } catch {}
        }
        if (-not $portalOk) {
            try {
                $h = Invoke-RestMethod -Uri "http://127.0.0.1:$portalPort/health" -TimeoutSec 2
                $summary = "center=$($h.centerCount)/1 room=$($h.roomCount)/2 game=$($h.gameCount)/2"
                if ($summary -ne $lastSummary) {
                    Write-Host ("      [WAIT] portal 集群发现进度: $summary")
                    $lastSummary = $summary
                }
                if ($h.centerCount -ge 1 -and $h.roomCount -ge 2 -and $h.gameCount -ge 2) {
                    $portalOk = $true
                    Write-Host '      [OK] portal 已就绪且全集群节点全部注册在线'
                }
            } catch {}
        }
        if ($insightOk -and $portalOk) { return $true }
        Start-Sleep -Seconds 2
    }
    Write-Host ("      [TIMEOUT] insight=$insightOk portal=$portalOk ($lastSummary)")
    return $false
}

# 严格从 deploy\.env 加载全部环境变量，严禁在脚本中使用默认值，缺失即报错退出
if (-not (Test-Path -LiteralPath $EnvFile)) {
    Write-Host "[ERROR] 未找到环境变量文件: `"$EnvFile`""
    Write-Host '[ERROR] 请检查 deploy\.env 是否存在并完成配置！'
    Finish-Script 1
}

$RequiredEnvVars = @(
    'RNACOS_IMAGE', 'MONGODB_IMAGE', 'REDIS_IMAGE',
    'RUST_BUILDER_BASE_IMAGE', 'RUST_BUILDER_IMAGE', 'GAME_SERVER_IMAGE',
    'CONTAINER_TIMEZONE', 'MONGODB_CONTAINER_USER',
    'RPC_CONFIG_PUBLIC_IP', 'RPC_CONFIG_PORT_OFFSET',
    'HOST_PORT_RNACOS_HTTP', 'HOST_PORT_RNACOS_GRPC', 'HOST_PORT_RNACOS_CONSOLE',
    'HOST_PORT_REDIS', 'HOST_PORT_MONGODB',
    'HOST_PORT_PORTAL', 'HOST_PORT_PORTAL_RPC',
    'HOST_PORT_GAME1', 'HOST_PORT_GAME1_RPC',
    'HOST_PORT_GAME2', 'HOST_PORT_GAME2_RPC',
    'HOST_PORT_CENTER_RPC',
    'HOST_PORT_ROOM1_RPC', 'HOST_PORT_ROOM2_RPC',
    'HOST_PORT_INSIGHT', 'HOST_PORT_INSIGHT_RPC'
)

$EnvMap = @{}
foreach ($rawLine in [System.IO.File]::ReadAllLines($EnvFile, [System.Text.UTF8Encoding]::new($false))) {
    $line = $rawLine.Trim()
    if ($line -eq '' -or $line.StartsWith('#')) { continue }
    $eqIdx = $line.IndexOf('=')
    if ($eqIdx -le 0) { continue }
    $k = $line.Substring(0, $eqIdx).Trim()
    $v = $line.Substring($eqIdx + 1).Trim()
    if ($k -ne '') {
        $EnvMap[$k] = $v
        [Environment]::SetEnvironmentVariable($k, $v, 'Process')
    }
}

$envMissing = $false
foreach ($k in $RequiredEnvVars) {
    if (-not $EnvMap.ContainsKey($k) -or [string]::IsNullOrEmpty($EnvMap[$k])) {
        Write-Host "[ERROR] deploy\.env 缺少必填环境变量: $k"
        $envMissing = $true
    }
}
if ($envMissing) {
    Write-Host '[ERROR] 请补全 deploy\.env 缺失配置后重试！'
    Finish-Script 1
}

Write-Host '============================================================'
Write-Host '  SimpleRustActor 集群构建与有序起服'
Write-Host '  起服顺序: infra -> center -> room/game -> portal/insight'
Write-Host '============================================================'
Write-Host ''

if ($SkipBuild) {
    Write-Host '[1/4] 已指定 --skip-build，跳过 Docker Rust 编译打包...'
} else {
    Write-Host '[1/4] 正在通过 Docker Rust 构建镜像编译服务端 release 二进制...'
    $rustBuilderImage     = $EnvMap['RUST_BUILDER_IMAGE']
    $rustBuilderBaseImage = $EnvMap['RUST_BUILDER_BASE_IMAGE']

    & docker image inspect $rustBuilderImage 1>$null 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "      首次构建编译镜像 $rustBuilderImage ..."
        & docker build -f (Join-Path $DeployDir 'Dockerfile.builder') `
            --build-arg "RUST_BUILDER_BASE_IMAGE=$rustBuilderBaseImage" `
            -t $rustBuilderImage `
            $DeployDir
        if ($LASTEXITCODE -ne 0) {
            Write-Host '[ERROR] 构建 Rust 编译镜像失败'
            Finish-Script 1
        }
    }

    New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'bin')         | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'logs')        | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'config\json') | Out-Null

    $buildCmd = 'cargo build --release --bin simple-rust-actor --bin robot && rm -f /workspace/deploy/data/gameserver/bin/simple-rust-actor /workspace/deploy/data/gameserver/bin/robot && cp target/release/simple-rust-actor /workspace/deploy/data/gameserver/bin/simple-rust-actor && cp target/release/robot /workspace/deploy/data/gameserver/bin/robot && chmod +x /workspace/deploy/data/gameserver/bin/simple-rust-actor /workspace/deploy/data/gameserver/bin/robot'
    & docker run --rm `
        -v "${RootDir}:/workspace" `
        -v 'simple_rust_actor_cargo_registry:/usr/local/cargo/registry' `
        -v 'simple_rust_actor_cargo_git:/usr/local/cargo/git' `
        -v 'simple_rust_actor_target:/workspace/server/target' `
        -w /workspace/server `
        $rustBuilderImage `
        bash -c $buildCmd
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] Docker Rust 编译失败'
        Finish-Script 1
    }
}

Write-Host '[2/4] 正在按依赖逆序优雅关闭现有 Docker Compose 集群...'
& (Join-Path $DeployDir 'stop.bat') --no-pause
if ($LASTEXITCODE -ne 0) {
    Write-Host '[WARN] 优雅停服返回非零状态，将继续同步配置并启动...'
}

Write-Host '[3/4] 正在同步策划 JSON 配置与运行目录至 deploy\data\gameserver...'
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'bin')         | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'logs')        | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $TargetDir 'config\json') | Out-Null
$srcJsonDir = Join-Path $RootDir 'server\common\resources\config\json'
if (Test-Path -LiteralPath $srcJsonDir) {
    Copy-Item -Path (Join-Path $srcJsonDir '*') -Destination (Join-Path $TargetDir 'config\json') -Recurse -Force
}

Write-Host '[4/4] 正在按服务依赖分层启动 Docker Compose 全集群...'
Push-Location -LiteralPath $DeployDir
try {
    Write-Host '  -> [Stage 1/4] 启动基础设施（mongodb / redis / rnacos）...'
    & docker compose up -d --force-recreate --no-deps --remove-orphans mongodb redis rnacos
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] 基础设施启动失败'
        Finish-Script 1
    }

    Write-Host '      等待 mongodb / redis / rnacos 就绪...'
    if (-not (Wait-Infra -EnvMap $EnvMap)) {
        Write-Host '[ERROR] 基础设施未在超时时间内就绪'
        Finish-Script 1
    }

    Write-Host '  -> [Stage 2/4] 启动中心服（center）...'
    & docker compose up -d --force-recreate --no-deps center
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] center 启动失败'
        Finish-Script 1
    }

    $centerPort = [int]$EnvMap['HOST_PORT_CENTER_RPC']
    Write-Host "      等待 center（gRPC:$centerPort）就绪..."
    if (-not (Wait-TcpPorts -Targets @(@{ Name = 'center'; Port = $centerPort; Ready = $false }) -TimeoutSec 60)) {
        Write-Host '[ERROR] center 未在超时时间内就绪'
        Finish-Script 1
    }

    Write-Host '  -> [Stage 3/4] 启动业务服（room1-2 / game1-2）...'
    & docker compose up -d --force-recreate --no-deps room1 room2 game1 game2
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] 业务服启动失败'
        Finish-Script 1
    }

    Write-Host '      等待 room1-2 / game1-2 监听端口就绪...'
    $bizTargets = @(
        @{ Name = 'room1'; Port = [int]$EnvMap['HOST_PORT_ROOM1_RPC']; Ready = $false },
        @{ Name = 'room2'; Port = [int]$EnvMap['HOST_PORT_ROOM2_RPC']; Ready = $false },
        @{ Name = 'game1'; Port = [int]$EnvMap['HOST_PORT_GAME1'];     Ready = $false },
        @{ Name = 'game2'; Port = [int]$EnvMap['HOST_PORT_GAME2'];     Ready = $false }
    )
    if (-not (Wait-TcpPorts -Targets $bizTargets -TimeoutSec 90)) {
        Write-Host '[ERROR] 部分业务服未在超时时间内就绪'
        Finish-Script 1
    }

    Write-Host '  -> [Stage 4/4] 启动入口服与运维服（portal / insight）...'
    & docker compose up -d --force-recreate --no-deps portal insight
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[ERROR] portal / insight 启动失败'
        Finish-Script 1
    }

    Write-Host '      等待 portal 发现全部业务节点（center=1 / room=2 / game=2）且 insight 就绪...'
    if (-not (Wait-PortalAndInsight -EnvMap $EnvMap -TimeoutSec 90)) {
        Write-Host '[ERROR] portal 或 insight 未在超时时间内完成全集群就绪校验'
        Finish-Script 1
    }
} finally {
    Pop-Location
}

Write-Host ''
Write-Host '[SUCCESS] 全集群已按依赖顺序启动并校验就绪！'
Write-Host "  Portal  : http://127.0.0.1:$($EnvMap['HOST_PORT_PORTAL'])/game"
Write-Host "  Health  : http://127.0.0.1:$($EnvMap['HOST_PORT_PORTAL'])/health"
Write-Host "  Insight : http://127.0.0.1:$($EnvMap['HOST_PORT_INSIGHT'])/api/game-time"
Write-Host "  rnacos  : http://127.0.0.1:$($EnvMap['HOST_PORT_RNACOS_CONSOLE'])"
Finish-Script 0
