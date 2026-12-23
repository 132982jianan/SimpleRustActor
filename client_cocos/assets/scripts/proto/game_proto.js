/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars*/
import $protobufDefault from "protobufjs/minimal.js";
import * as $protobufStar from "protobufjs/minimal.js";
import $LongDefault from "long";
import * as $LongStar from "long";

const $protobuf = ($protobufDefault && $protobufDefault.Reader)
    ? $protobufDefault
    : (($protobufStar && $protobufStar.default && $protobufStar.default.Reader)
        ? $protobufStar.default
        : $protobufStar);

const $Long = ($LongDefault && $LongDefault.fromBits)
    ? $LongDefault
    : (($LongStar && $LongStar.default && $LongStar.default.fromBits)
        ? $LongStar.default
        : $LongStar);

if ($protobuf && $protobuf.util && $Long) {
    $protobuf.util.Long = $Long;
    if (typeof $protobuf.configure === "function") {
        $protobuf.configure();
    }
}

// Common aliases
const $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;

// Exported root namespace
const $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

export const proto = $root.proto = (() => {

    /**
     * Namespace proto.
     * @exports proto
     * @namespace
     */
    const proto = {};

    proto.ChatSendReq = (function() {

        /**
         * Properties of a ChatSendReq.
         * @memberof proto
         * @interface IChatSendReq
         * @property {proto.ChatChannel|null} [channel] ChatSendReq channel
         * @property {string|null} [content] ChatSendReq content
         */

        /**
         * Constructs a new ChatSendReq.
         * @memberof proto
         * @classdesc Represents a ChatSendReq.
         * @implements IChatSendReq
         * @constructor
         * @param {proto.IChatSendReq=} [p] Properties to set
         */
        function ChatSendReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatSendReq channel.
         * @member {proto.ChatChannel} channel
         * @memberof proto.ChatSendReq
         * @instance
         */
        ChatSendReq.prototype.channel = 0;

        /**
         * ChatSendReq content.
         * @member {string} content
         * @memberof proto.ChatSendReq
         * @instance
         */
        ChatSendReq.prototype.content = "";

        /**
         * Creates a new ChatSendReq instance using the specified properties.
         * @function create
         * @memberof proto.ChatSendReq
         * @static
         * @param {proto.IChatSendReq=} [properties] Properties to set
         * @returns {proto.ChatSendReq} ChatSendReq instance
         */
        ChatSendReq.create = function create(properties) {
            return new ChatSendReq(properties);
        };

        /**
         * Encodes the specified ChatSendReq message. Does not implicitly {@link proto.ChatSendReq.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatSendReq
         * @static
         * @param {proto.IChatSendReq} m ChatSendReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatSendReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel"))
                w.uint32(8).int32(m.channel);
            if (m.content != null && Object.hasOwnProperty.call(m, "content"))
                w.uint32(18).string(m.content);
            return w;
        };

        /**
         * Encodes the specified ChatSendReq message, length delimited. Does not implicitly {@link proto.ChatSendReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatSendReq
         * @static
         * @param {proto.IChatSendReq} message ChatSendReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatSendReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatSendReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatSendReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatSendReq} ChatSendReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatSendReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatSendReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.channel = r.int32();
                        break;
                    }
                case 2: {
                        m.content = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatSendReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatSendReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatSendReq} ChatSendReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatSendReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatSendReq message.
         * @function verify
         * @memberof proto.ChatSendReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatSendReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                switch (m.channel) {
                default:
                    return "channel: enum value expected";
                case 0:
                case 2:
                    break;
                }
            }
            if (m.content != null && Object.hasOwnProperty.call(m, "content")) {
                if (!$util.isString(m.content))
                    return "content: string expected";
            }
            return null;
        };

        /**
         * Creates a ChatSendReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatSendReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatSendReq} ChatSendReq
         */
        ChatSendReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatSendReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatSendReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatSendReq();
            switch (d.channel) {
            default:
                if (typeof d.channel === "number") {
                    m.channel = d.channel;
                    break;
                }
                break;
            case "ChatUnknown":
            case 0:
                m.channel = 0;
                break;
            case "ChatRoom":
            case 2:
                m.channel = 2;
                break;
            }
            if (d.content != null) {
                m.content = String(d.content);
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatSendReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatSendReq
         * @static
         * @param {proto.ChatSendReq} m ChatSendReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatSendReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.channel = o.enums === String ? "ChatUnknown" : 0;
                d.content = "";
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                d.channel = o.enums === String ? $root.proto.ChatChannel[m.channel] === undefined ? m.channel : $root.proto.ChatChannel[m.channel] : m.channel;
            }
            if (m.content != null && Object.hasOwnProperty.call(m, "content")) {
                d.content = m.content;
            }
            return d;
        };

        /**
         * Converts this ChatSendReq to JSON.
         * @function toJSON
         * @memberof proto.ChatSendReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatSendReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatSendReq
         * @function getTypeUrl
         * @memberof proto.ChatSendReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatSendReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatSendReq";
        };

        return ChatSendReq;
    })();

    proto.ChatSendResp = (function() {

        /**
         * Properties of a ChatSendResp.
         * @memberof proto
         * @interface IChatSendResp
         * @property {proto.ErrorCode|null} [code] ChatSendResp code
         */

        /**
         * Constructs a new ChatSendResp.
         * @memberof proto
         * @classdesc Represents a ChatSendResp.
         * @implements IChatSendResp
         * @constructor
         * @param {proto.IChatSendResp=} [p] Properties to set
         */
        function ChatSendResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatSendResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.ChatSendResp
         * @instance
         */
        ChatSendResp.prototype.code = 0;

        /**
         * Creates a new ChatSendResp instance using the specified properties.
         * @function create
         * @memberof proto.ChatSendResp
         * @static
         * @param {proto.IChatSendResp=} [properties] Properties to set
         * @returns {proto.ChatSendResp} ChatSendResp instance
         */
        ChatSendResp.create = function create(properties) {
            return new ChatSendResp(properties);
        };

        /**
         * Encodes the specified ChatSendResp message. Does not implicitly {@link proto.ChatSendResp.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatSendResp
         * @static
         * @param {proto.IChatSendResp} m ChatSendResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatSendResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            return w;
        };

        /**
         * Encodes the specified ChatSendResp message, length delimited. Does not implicitly {@link proto.ChatSendResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatSendResp
         * @static
         * @param {proto.IChatSendResp} message ChatSendResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatSendResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatSendResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatSendResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatSendResp} ChatSendResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatSendResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatSendResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatSendResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatSendResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatSendResp} ChatSendResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatSendResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatSendResp message.
         * @function verify
         * @memberof proto.ChatSendResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatSendResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a ChatSendResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatSendResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatSendResp} ChatSendResp
         */
        ChatSendResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatSendResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatSendResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatSendResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatSendResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatSendResp
         * @static
         * @param {proto.ChatSendResp} m ChatSendResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatSendResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            return d;
        };

        /**
         * Converts this ChatSendResp to JSON.
         * @function toJSON
         * @memberof proto.ChatSendResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatSendResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatSendResp
         * @function getTypeUrl
         * @memberof proto.ChatSendResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatSendResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatSendResp";
        };

        return ChatSendResp;
    })();

    proto.ChatHistoryReq = (function() {

        /**
         * Properties of a ChatHistoryReq.
         * @memberof proto
         * @interface IChatHistoryReq
         * @property {proto.ChatChannel|null} [channel] ChatHistoryReq channel
         */

        /**
         * Constructs a new ChatHistoryReq.
         * @memberof proto
         * @classdesc Represents a ChatHistoryReq.
         * @implements IChatHistoryReq
         * @constructor
         * @param {proto.IChatHistoryReq=} [p] Properties to set
         */
        function ChatHistoryReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatHistoryReq channel.
         * @member {proto.ChatChannel} channel
         * @memberof proto.ChatHistoryReq
         * @instance
         */
        ChatHistoryReq.prototype.channel = 0;

        /**
         * Creates a new ChatHistoryReq instance using the specified properties.
         * @function create
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {proto.IChatHistoryReq=} [properties] Properties to set
         * @returns {proto.ChatHistoryReq} ChatHistoryReq instance
         */
        ChatHistoryReq.create = function create(properties) {
            return new ChatHistoryReq(properties);
        };

        /**
         * Encodes the specified ChatHistoryReq message. Does not implicitly {@link proto.ChatHistoryReq.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {proto.IChatHistoryReq} m ChatHistoryReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatHistoryReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel"))
                w.uint32(8).int32(m.channel);
            return w;
        };

        /**
         * Encodes the specified ChatHistoryReq message, length delimited. Does not implicitly {@link proto.ChatHistoryReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {proto.IChatHistoryReq} message ChatHistoryReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatHistoryReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatHistoryReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatHistoryReq} ChatHistoryReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatHistoryReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatHistoryReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.channel = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatHistoryReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatHistoryReq} ChatHistoryReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatHistoryReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatHistoryReq message.
         * @function verify
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatHistoryReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                switch (m.channel) {
                default:
                    return "channel: enum value expected";
                case 0:
                case 2:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a ChatHistoryReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatHistoryReq} ChatHistoryReq
         */
        ChatHistoryReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatHistoryReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatHistoryReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatHistoryReq();
            switch (d.channel) {
            default:
                if (typeof d.channel === "number") {
                    m.channel = d.channel;
                    break;
                }
                break;
            case "ChatUnknown":
            case 0:
                m.channel = 0;
                break;
            case "ChatRoom":
            case 2:
                m.channel = 2;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatHistoryReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {proto.ChatHistoryReq} m ChatHistoryReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatHistoryReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.channel = o.enums === String ? "ChatUnknown" : 0;
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                d.channel = o.enums === String ? $root.proto.ChatChannel[m.channel] === undefined ? m.channel : $root.proto.ChatChannel[m.channel] : m.channel;
            }
            return d;
        };

        /**
         * Converts this ChatHistoryReq to JSON.
         * @function toJSON
         * @memberof proto.ChatHistoryReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatHistoryReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatHistoryReq
         * @function getTypeUrl
         * @memberof proto.ChatHistoryReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatHistoryReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatHistoryReq";
        };

        return ChatHistoryReq;
    })();

    proto.ChatHistoryResp = (function() {

        /**
         * Properties of a ChatHistoryResp.
         * @memberof proto
         * @interface IChatHistoryResp
         * @property {proto.ErrorCode|null} [code] ChatHistoryResp code
         * @property {proto.ChatChannel|null} [channel] ChatHistoryResp channel
         * @property {number|Long|null} [targetId] ChatHistoryResp targetId
         * @property {Array.<proto.IChatMessage>|null} [messages] ChatHistoryResp messages
         */

        /**
         * Constructs a new ChatHistoryResp.
         * @memberof proto
         * @classdesc Represents a ChatHistoryResp.
         * @implements IChatHistoryResp
         * @constructor
         * @param {proto.IChatHistoryResp=} [p] Properties to set
         */
        function ChatHistoryResp(p) {
            this.messages = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatHistoryResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.ChatHistoryResp
         * @instance
         */
        ChatHistoryResp.prototype.code = 0;

        /**
         * ChatHistoryResp channel.
         * @member {proto.ChatChannel} channel
         * @memberof proto.ChatHistoryResp
         * @instance
         */
        ChatHistoryResp.prototype.channel = 0;

        /**
         * ChatHistoryResp targetId.
         * @member {number|Long} targetId
         * @memberof proto.ChatHistoryResp
         * @instance
         */
        ChatHistoryResp.prototype.targetId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ChatHistoryResp messages.
         * @member {Array.<proto.IChatMessage>} messages
         * @memberof proto.ChatHistoryResp
         * @instance
         */
        ChatHistoryResp.prototype.messages = $util.emptyArray;

        /**
         * Creates a new ChatHistoryResp instance using the specified properties.
         * @function create
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {proto.IChatHistoryResp=} [properties] Properties to set
         * @returns {proto.ChatHistoryResp} ChatHistoryResp instance
         */
        ChatHistoryResp.create = function create(properties) {
            return new ChatHistoryResp(properties);
        };

        /**
         * Encodes the specified ChatHistoryResp message. Does not implicitly {@link proto.ChatHistoryResp.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {proto.IChatHistoryResp} m ChatHistoryResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatHistoryResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel"))
                w.uint32(16).int32(m.channel);
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId"))
                w.uint32(24).int64(m.targetId);
            if (m.messages != null && m.messages.length) {
                for (var i = 0; i < m.messages.length; ++i)
                    $root.proto.ChatMessage.encode(m.messages[i], w.uint32(34).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified ChatHistoryResp message, length delimited. Does not implicitly {@link proto.ChatHistoryResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {proto.IChatHistoryResp} message ChatHistoryResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatHistoryResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatHistoryResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatHistoryResp} ChatHistoryResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatHistoryResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatHistoryResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.channel = r.int32();
                        break;
                    }
                case 3: {
                        m.targetId = r.int64();
                        break;
                    }
                case 4: {
                        if (!(m.messages && m.messages.length))
                            m.messages = [];
                        m.messages.push($root.proto.ChatMessage.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatHistoryResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatHistoryResp} ChatHistoryResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatHistoryResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatHistoryResp message.
         * @function verify
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatHistoryResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                switch (m.channel) {
                default:
                    return "channel: enum value expected";
                case 0:
                case 2:
                    break;
                }
            }
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId")) {
                if (!$util.isInteger(m.targetId) && !(m.targetId && $util.isInteger(m.targetId.low) && $util.isInteger(m.targetId.high)))
                    return "targetId: integer|Long expected";
            }
            if (m.messages != null && Object.hasOwnProperty.call(m, "messages")) {
                if (!Array.isArray(m.messages))
                    return "messages: array expected";
                for (var i = 0; i < m.messages.length; ++i) {
                    {
                        var e = $root.proto.ChatMessage.verify(m.messages[i], n + 1);
                        if (e)
                            return "messages." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a ChatHistoryResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatHistoryResp} ChatHistoryResp
         */
        ChatHistoryResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatHistoryResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatHistoryResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatHistoryResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            switch (d.channel) {
            default:
                if (typeof d.channel === "number") {
                    m.channel = d.channel;
                    break;
                }
                break;
            case "ChatUnknown":
            case 0:
                m.channel = 0;
                break;
            case "ChatRoom":
            case 2:
                m.channel = 2;
                break;
            }
            if (d.targetId != null) {
                if ($util.Long)
                    m.targetId = $util.Long.fromValue(d.targetId, false);
                else if (typeof d.targetId === "string")
                    m.targetId = parseInt(d.targetId, 10);
                else if (typeof d.targetId === "number")
                    m.targetId = d.targetId;
                else if (typeof d.targetId === "object")
                    m.targetId = new $util.LongBits(d.targetId.low >>> 0, d.targetId.high >>> 0).toNumber();
            }
            if (d.messages) {
                if (!Array.isArray(d.messages))
                    throw TypeError(".proto.ChatHistoryResp.messages: array expected");
                m.messages = [];
                for (var i = 0; i < d.messages.length; ++i) {
                    if (!$util.isObject(d.messages[i]))
                        throw TypeError(".proto.ChatHistoryResp.messages: object expected");
                    m.messages[i] = $root.proto.ChatMessage.fromObject(d.messages[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatHistoryResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {proto.ChatHistoryResp} m ChatHistoryResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatHistoryResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.messages = [];
            }
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.channel = o.enums === String ? "ChatUnknown" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.targetId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.targetId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                d.channel = o.enums === String ? $root.proto.ChatChannel[m.channel] === undefined ? m.channel : $root.proto.ChatChannel[m.channel] : m.channel;
            }
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.targetId = typeof m.targetId === "number" ? BigInt(m.targetId) : $util.Long.fromBits(m.targetId.low >>> 0, m.targetId.high >>> 0, false).toBigInt();
                else if (typeof m.targetId === "number")
                    d.targetId = o.longs === String ? String(m.targetId) : m.targetId;
                else
                    d.targetId = o.longs === String ? $util.Long.prototype.toString.call(m.targetId) : o.longs === Number ? new $util.LongBits(m.targetId.low >>> 0, m.targetId.high >>> 0).toNumber() : m.targetId;
            }
            if (m.messages && m.messages.length) {
                d.messages = [];
                for (var j = 0; j < m.messages.length; ++j) {
                    d.messages[j] = $root.proto.ChatMessage.toObject(m.messages[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this ChatHistoryResp to JSON.
         * @function toJSON
         * @memberof proto.ChatHistoryResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatHistoryResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatHistoryResp
         * @function getTypeUrl
         * @memberof proto.ChatHistoryResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatHistoryResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatHistoryResp";
        };

        return ChatHistoryResp;
    })();

    proto.ChatMessagePush = (function() {

        /**
         * Properties of a ChatMessagePush.
         * @memberof proto
         * @interface IChatMessagePush
         * @property {proto.IChatMessage|null} [message] ChatMessagePush message
         */

        /**
         * Constructs a new ChatMessagePush.
         * @memberof proto
         * @classdesc Represents a ChatMessagePush.
         * @implements IChatMessagePush
         * @constructor
         * @param {proto.IChatMessagePush=} [p] Properties to set
         */
        function ChatMessagePush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatMessagePush message.
         * @member {proto.IChatMessage|null|undefined} message
         * @memberof proto.ChatMessagePush
         * @instance
         */
        ChatMessagePush.prototype.message = null;

        /**
         * Creates a new ChatMessagePush instance using the specified properties.
         * @function create
         * @memberof proto.ChatMessagePush
         * @static
         * @param {proto.IChatMessagePush=} [properties] Properties to set
         * @returns {proto.ChatMessagePush} ChatMessagePush instance
         */
        ChatMessagePush.create = function create(properties) {
            return new ChatMessagePush(properties);
        };

        /**
         * Encodes the specified ChatMessagePush message. Does not implicitly {@link proto.ChatMessagePush.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatMessagePush
         * @static
         * @param {proto.IChatMessagePush} m ChatMessagePush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatMessagePush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.message != null && Object.hasOwnProperty.call(m, "message"))
                $root.proto.ChatMessage.encode(m.message, w.uint32(10).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified ChatMessagePush message, length delimited. Does not implicitly {@link proto.ChatMessagePush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatMessagePush
         * @static
         * @param {proto.IChatMessagePush} message ChatMessagePush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatMessagePush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatMessagePush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatMessagePush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatMessagePush} ChatMessagePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatMessagePush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatMessagePush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.message = $root.proto.ChatMessage.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatMessagePush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatMessagePush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatMessagePush} ChatMessagePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatMessagePush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatMessagePush message.
         * @function verify
         * @memberof proto.ChatMessagePush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatMessagePush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                {
                    var e = $root.proto.ChatMessage.verify(m.message, n + 1);
                    if (e)
                        return "message." + e;
                }
            }
            return null;
        };

        /**
         * Creates a ChatMessagePush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatMessagePush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatMessagePush} ChatMessagePush
         */
        ChatMessagePush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatMessagePush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatMessagePush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatMessagePush();
            if (d.message != null) {
                if (!$util.isObject(d.message))
                    throw TypeError(".proto.ChatMessagePush.message: object expected");
                m.message = $root.proto.ChatMessage.fromObject(d.message, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatMessagePush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatMessagePush
         * @static
         * @param {proto.ChatMessagePush} m ChatMessagePush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatMessagePush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.message = null;
            }
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                d.message = $root.proto.ChatMessage.toObject(m.message, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this ChatMessagePush to JSON.
         * @function toJSON
         * @memberof proto.ChatMessagePush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatMessagePush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatMessagePush
         * @function getTypeUrl
         * @memberof proto.ChatMessagePush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatMessagePush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatMessagePush";
        };

        return ChatMessagePush;
    })();

    /**
     * ChatChannel enum.
     * @name proto.ChatChannel
     * @enum {number}
     * @property {number} ChatUnknown=0 ChatUnknown value
     * @property {number} ChatRoom=2 ChatRoom value
     */
    proto.ChatChannel = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "ChatUnknown"] = 0;
        values[valuesById[2] = "ChatRoom"] = 2;
        return values;
    })();

    proto.ChatMessage = (function() {

        /**
         * Properties of a ChatMessage.
         * @memberof proto
         * @interface IChatMessage
         * @property {number|Long|null} [msgUid] ChatMessage msgUid
         * @property {proto.ChatChannel|null} [channel] ChatMessage channel
         * @property {number|Long|null} [senderId] ChatMessage senderId
         * @property {string|null} [senderName] ChatMessage senderName
         * @property {number|Long|null} [targetId] ChatMessage targetId
         * @property {string|null} [content] ChatMessage content
         * @property {number|Long|null} [timestamp] ChatMessage timestamp
         */

        /**
         * Constructs a new ChatMessage.
         * @memberof proto
         * @classdesc Represents a ChatMessage.
         * @implements IChatMessage
         * @constructor
         * @param {proto.IChatMessage=} [p] Properties to set
         */
        function ChatMessage(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ChatMessage msgUid.
         * @member {number|Long} msgUid
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.msgUid = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ChatMessage channel.
         * @member {proto.ChatChannel} channel
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.channel = 0;

        /**
         * ChatMessage senderId.
         * @member {number|Long} senderId
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.senderId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ChatMessage senderName.
         * @member {string} senderName
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.senderName = "";

        /**
         * ChatMessage targetId.
         * @member {number|Long} targetId
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.targetId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ChatMessage content.
         * @member {string} content
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.content = "";

        /**
         * ChatMessage timestamp.
         * @member {number|Long} timestamp
         * @memberof proto.ChatMessage
         * @instance
         */
        ChatMessage.prototype.timestamp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new ChatMessage instance using the specified properties.
         * @function create
         * @memberof proto.ChatMessage
         * @static
         * @param {proto.IChatMessage=} [properties] Properties to set
         * @returns {proto.ChatMessage} ChatMessage instance
         */
        ChatMessage.create = function create(properties) {
            return new ChatMessage(properties);
        };

        /**
         * Encodes the specified ChatMessage message. Does not implicitly {@link proto.ChatMessage.verify|verify} messages.
         * @function encode
         * @memberof proto.ChatMessage
         * @static
         * @param {proto.IChatMessage} m ChatMessage message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatMessage.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.msgUid != null && Object.hasOwnProperty.call(m, "msgUid"))
                w.uint32(8).int64(m.msgUid);
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel"))
                w.uint32(16).int32(m.channel);
            if (m.senderId != null && Object.hasOwnProperty.call(m, "senderId"))
                w.uint32(24).int64(m.senderId);
            if (m.senderName != null && Object.hasOwnProperty.call(m, "senderName"))
                w.uint32(34).string(m.senderName);
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId"))
                w.uint32(40).int64(m.targetId);
            if (m.content != null && Object.hasOwnProperty.call(m, "content"))
                w.uint32(50).string(m.content);
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp"))
                w.uint32(56).int64(m.timestamp);
            return w;
        };

        /**
         * Encodes the specified ChatMessage message, length delimited. Does not implicitly {@link proto.ChatMessage.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ChatMessage
         * @static
         * @param {proto.IChatMessage} message ChatMessage message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ChatMessage.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ChatMessage message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ChatMessage
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ChatMessage} ChatMessage
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatMessage.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ChatMessage();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.msgUid = r.int64();
                        break;
                    }
                case 2: {
                        m.channel = r.int32();
                        break;
                    }
                case 3: {
                        m.senderId = r.int64();
                        break;
                    }
                case 4: {
                        m.senderName = r.string();
                        break;
                    }
                case 5: {
                        m.targetId = r.int64();
                        break;
                    }
                case 6: {
                        m.content = r.string();
                        break;
                    }
                case 7: {
                        m.timestamp = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ChatMessage message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ChatMessage
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ChatMessage} ChatMessage
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ChatMessage.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ChatMessage message.
         * @function verify
         * @memberof proto.ChatMessage
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ChatMessage.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.msgUid != null && Object.hasOwnProperty.call(m, "msgUid")) {
                if (!$util.isInteger(m.msgUid) && !(m.msgUid && $util.isInteger(m.msgUid.low) && $util.isInteger(m.msgUid.high)))
                    return "msgUid: integer|Long expected";
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                switch (m.channel) {
                default:
                    return "channel: enum value expected";
                case 0:
                case 2:
                    break;
                }
            }
            if (m.senderId != null && Object.hasOwnProperty.call(m, "senderId")) {
                if (!$util.isInteger(m.senderId) && !(m.senderId && $util.isInteger(m.senderId.low) && $util.isInteger(m.senderId.high)))
                    return "senderId: integer|Long expected";
            }
            if (m.senderName != null && Object.hasOwnProperty.call(m, "senderName")) {
                if (!$util.isString(m.senderName))
                    return "senderName: string expected";
            }
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId")) {
                if (!$util.isInteger(m.targetId) && !(m.targetId && $util.isInteger(m.targetId.low) && $util.isInteger(m.targetId.high)))
                    return "targetId: integer|Long expected";
            }
            if (m.content != null && Object.hasOwnProperty.call(m, "content")) {
                if (!$util.isString(m.content))
                    return "content: string expected";
            }
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp")) {
                if (!$util.isInteger(m.timestamp) && !(m.timestamp && $util.isInteger(m.timestamp.low) && $util.isInteger(m.timestamp.high)))
                    return "timestamp: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a ChatMessage message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ChatMessage
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ChatMessage} ChatMessage
         */
        ChatMessage.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ChatMessage)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ChatMessage: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ChatMessage();
            if (d.msgUid != null) {
                if ($util.Long)
                    m.msgUid = $util.Long.fromValue(d.msgUid, false);
                else if (typeof d.msgUid === "string")
                    m.msgUid = parseInt(d.msgUid, 10);
                else if (typeof d.msgUid === "number")
                    m.msgUid = d.msgUid;
                else if (typeof d.msgUid === "object")
                    m.msgUid = new $util.LongBits(d.msgUid.low >>> 0, d.msgUid.high >>> 0).toNumber();
            }
            switch (d.channel) {
            default:
                if (typeof d.channel === "number") {
                    m.channel = d.channel;
                    break;
                }
                break;
            case "ChatUnknown":
            case 0:
                m.channel = 0;
                break;
            case "ChatRoom":
            case 2:
                m.channel = 2;
                break;
            }
            if (d.senderId != null) {
                if ($util.Long)
                    m.senderId = $util.Long.fromValue(d.senderId, false);
                else if (typeof d.senderId === "string")
                    m.senderId = parseInt(d.senderId, 10);
                else if (typeof d.senderId === "number")
                    m.senderId = d.senderId;
                else if (typeof d.senderId === "object")
                    m.senderId = new $util.LongBits(d.senderId.low >>> 0, d.senderId.high >>> 0).toNumber();
            }
            if (d.senderName != null) {
                m.senderName = String(d.senderName);
            }
            if (d.targetId != null) {
                if ($util.Long)
                    m.targetId = $util.Long.fromValue(d.targetId, false);
                else if (typeof d.targetId === "string")
                    m.targetId = parseInt(d.targetId, 10);
                else if (typeof d.targetId === "number")
                    m.targetId = d.targetId;
                else if (typeof d.targetId === "object")
                    m.targetId = new $util.LongBits(d.targetId.low >>> 0, d.targetId.high >>> 0).toNumber();
            }
            if (d.content != null) {
                m.content = String(d.content);
            }
            if (d.timestamp != null) {
                if ($util.Long)
                    m.timestamp = $util.Long.fromValue(d.timestamp, false);
                else if (typeof d.timestamp === "string")
                    m.timestamp = parseInt(d.timestamp, 10);
                else if (typeof d.timestamp === "number")
                    m.timestamp = d.timestamp;
                else if (typeof d.timestamp === "object")
                    m.timestamp = new $util.LongBits(d.timestamp.low >>> 0, d.timestamp.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a ChatMessage message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ChatMessage
         * @static
         * @param {proto.ChatMessage} m ChatMessage
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ChatMessage.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.msgUid = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.msgUid = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.channel = o.enums === String ? "ChatUnknown" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.senderId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.senderId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.senderName = "";
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.targetId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.targetId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.content = "";
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.timestamp = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.timestamp = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.msgUid != null && Object.hasOwnProperty.call(m, "msgUid")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.msgUid = typeof m.msgUid === "number" ? BigInt(m.msgUid) : $util.Long.fromBits(m.msgUid.low >>> 0, m.msgUid.high >>> 0, false).toBigInt();
                else if (typeof m.msgUid === "number")
                    d.msgUid = o.longs === String ? String(m.msgUid) : m.msgUid;
                else
                    d.msgUid = o.longs === String ? $util.Long.prototype.toString.call(m.msgUid) : o.longs === Number ? new $util.LongBits(m.msgUid.low >>> 0, m.msgUid.high >>> 0).toNumber() : m.msgUid;
            }
            if (m.channel != null && Object.hasOwnProperty.call(m, "channel")) {
                d.channel = o.enums === String ? $root.proto.ChatChannel[m.channel] === undefined ? m.channel : $root.proto.ChatChannel[m.channel] : m.channel;
            }
            if (m.senderId != null && Object.hasOwnProperty.call(m, "senderId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.senderId = typeof m.senderId === "number" ? BigInt(m.senderId) : $util.Long.fromBits(m.senderId.low >>> 0, m.senderId.high >>> 0, false).toBigInt();
                else if (typeof m.senderId === "number")
                    d.senderId = o.longs === String ? String(m.senderId) : m.senderId;
                else
                    d.senderId = o.longs === String ? $util.Long.prototype.toString.call(m.senderId) : o.longs === Number ? new $util.LongBits(m.senderId.low >>> 0, m.senderId.high >>> 0).toNumber() : m.senderId;
            }
            if (m.senderName != null && Object.hasOwnProperty.call(m, "senderName")) {
                d.senderName = m.senderName;
            }
            if (m.targetId != null && Object.hasOwnProperty.call(m, "targetId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.targetId = typeof m.targetId === "number" ? BigInt(m.targetId) : $util.Long.fromBits(m.targetId.low >>> 0, m.targetId.high >>> 0, false).toBigInt();
                else if (typeof m.targetId === "number")
                    d.targetId = o.longs === String ? String(m.targetId) : m.targetId;
                else
                    d.targetId = o.longs === String ? $util.Long.prototype.toString.call(m.targetId) : o.longs === Number ? new $util.LongBits(m.targetId.low >>> 0, m.targetId.high >>> 0).toNumber() : m.targetId;
            }
            if (m.content != null && Object.hasOwnProperty.call(m, "content")) {
                d.content = m.content;
            }
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.timestamp = typeof m.timestamp === "number" ? BigInt(m.timestamp) : $util.Long.fromBits(m.timestamp.low >>> 0, m.timestamp.high >>> 0, false).toBigInt();
                else if (typeof m.timestamp === "number")
                    d.timestamp = o.longs === String ? String(m.timestamp) : m.timestamp;
                else
                    d.timestamp = o.longs === String ? $util.Long.prototype.toString.call(m.timestamp) : o.longs === Number ? new $util.LongBits(m.timestamp.low >>> 0, m.timestamp.high >>> 0).toNumber() : m.timestamp;
            }
            return d;
        };

        /**
         * Converts this ChatMessage to JSON.
         * @function toJSON
         * @memberof proto.ChatMessage
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ChatMessage.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ChatMessage
         * @function getTypeUrl
         * @memberof proto.ChatMessage
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ChatMessage.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ChatMessage";
        };

        return ChatMessage;
    })();

    /**
     * ErrorCode enum.
     * @name proto.ErrorCode
     * @enum {number}
     * @property {number} ErrOk=0 ErrOk value
     * @property {number} ErrUnknown=1 ErrUnknown value
     * @property {number} ErrInvalidParam=2 ErrInvalidParam value
     * @property {number} ErrNotLoggedIn=3 ErrNotLoggedIn value
     * @property {number} ErrServerBusy=4 ErrServerBusy value
     * @property {number} LoginAlreadyLogin=100 LoginAlreadyLogin value
     * @property {number} LoginInvalidAccount=101 LoginInvalidAccount value
     * @property {number} LoginSectorNotFound=102 LoginSectorNotFound value
     * @property {number} BeanNotEnough=200 BeanNotEnough value
     * @property {number} MatchAlreadyInQueue=201 MatchAlreadyInQueue value
     * @property {number} MatchNotInQueue=202 MatchNotInQueue value
     * @property {number} MatchAlreadyInRoom=203 MatchAlreadyInRoom value
     * @property {number} GomokuRoomNotFound=300 GomokuRoomNotFound value
     * @property {number} GomokuNotYourTurn=301 GomokuNotYourTurn value
     * @property {number} GomokuCellOccupied=302 GomokuCellOccupied value
     * @property {number} GomokuOutOfBounds=303 GomokuOutOfBounds value
     * @property {number} GomokuAlreadyFinished=304 GomokuAlreadyFinished value
     * @property {number} GomokuDrawAlreadyPending=305 GomokuDrawAlreadyPending value
     * @property {number} GomokuDrawNoPending=306 GomokuDrawNoPending value
     * @property {number} ChatEmptyContent=400 ChatEmptyContent value
     * @property {number} ChatTooLong=401 ChatTooLong value
     * @property {number} ChatNotInRoom=403 ChatNotInRoom value
     * @property {number} ShopDailyLimit=800 ShopDailyLimit value
     * @property {number} ShopOfferChanged=801 ShopOfferChanged value
     * @property {number} GomokuReplayUnavailable=900 GomokuReplayUnavailable value
     */
    proto.ErrorCode = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "ErrOk"] = 0;
        values[valuesById[1] = "ErrUnknown"] = 1;
        values[valuesById[2] = "ErrInvalidParam"] = 2;
        values[valuesById[3] = "ErrNotLoggedIn"] = 3;
        values[valuesById[4] = "ErrServerBusy"] = 4;
        values[valuesById[100] = "LoginAlreadyLogin"] = 100;
        values[valuesById[101] = "LoginInvalidAccount"] = 101;
        values[valuesById[102] = "LoginSectorNotFound"] = 102;
        values[valuesById[200] = "BeanNotEnough"] = 200;
        values[valuesById[201] = "MatchAlreadyInQueue"] = 201;
        values[valuesById[202] = "MatchNotInQueue"] = 202;
        values[valuesById[203] = "MatchAlreadyInRoom"] = 203;
        values[valuesById[300] = "GomokuRoomNotFound"] = 300;
        values[valuesById[301] = "GomokuNotYourTurn"] = 301;
        values[valuesById[302] = "GomokuCellOccupied"] = 302;
        values[valuesById[303] = "GomokuOutOfBounds"] = 303;
        values[valuesById[304] = "GomokuAlreadyFinished"] = 304;
        values[valuesById[305] = "GomokuDrawAlreadyPending"] = 305;
        values[valuesById[306] = "GomokuDrawNoPending"] = 306;
        values[valuesById[400] = "ChatEmptyContent"] = 400;
        values[valuesById[401] = "ChatTooLong"] = 401;
        values[valuesById[403] = "ChatNotInRoom"] = 403;
        values[valuesById[800] = "ShopDailyLimit"] = 800;
        values[valuesById[801] = "ShopOfferChanged"] = 801;
        values[valuesById[900] = "GomokuReplayUnavailable"] = 900;
        return values;
    })();

    proto.ClientMsg = (function() {

        /**
         * Properties of a ClientMsg.
         * @memberof proto
         * @interface IClientMsg
         * @property {proto.MsgId|null} [msgId] ClientMsg msgId
         * @property {Uint8Array|null} [body] ClientMsg body
         */

        /**
         * Constructs a new ClientMsg.
         * @memberof proto
         * @classdesc Represents a ClientMsg.
         * @implements IClientMsg
         * @constructor
         * @param {proto.IClientMsg=} [p] Properties to set
         */
        function ClientMsg(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ClientMsg msgId.
         * @member {proto.MsgId} msgId
         * @memberof proto.ClientMsg
         * @instance
         */
        ClientMsg.prototype.msgId = 0;

        /**
         * ClientMsg body.
         * @member {Uint8Array} body
         * @memberof proto.ClientMsg
         * @instance
         */
        ClientMsg.prototype.body = $util.newBuffer([]);

        /**
         * Creates a new ClientMsg instance using the specified properties.
         * @function create
         * @memberof proto.ClientMsg
         * @static
         * @param {proto.IClientMsg=} [properties] Properties to set
         * @returns {proto.ClientMsg} ClientMsg instance
         */
        ClientMsg.create = function create(properties) {
            return new ClientMsg(properties);
        };

        /**
         * Encodes the specified ClientMsg message. Does not implicitly {@link proto.ClientMsg.verify|verify} messages.
         * @function encode
         * @memberof proto.ClientMsg
         * @static
         * @param {proto.IClientMsg} m ClientMsg message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClientMsg.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.msgId != null && Object.hasOwnProperty.call(m, "msgId"))
                w.uint32(8).int32(m.msgId);
            if (m.body != null && Object.hasOwnProperty.call(m, "body"))
                w.uint32(18).bytes(m.body);
            return w;
        };

        /**
         * Encodes the specified ClientMsg message, length delimited. Does not implicitly {@link proto.ClientMsg.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ClientMsg
         * @static
         * @param {proto.IClientMsg} message ClientMsg message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClientMsg.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ClientMsg message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ClientMsg
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ClientMsg} ClientMsg
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClientMsg.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ClientMsg();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.msgId = r.int32();
                        break;
                    }
                case 2: {
                        m.body = r.bytes();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ClientMsg message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ClientMsg
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ClientMsg} ClientMsg
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClientMsg.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ClientMsg message.
         * @function verify
         * @memberof proto.ClientMsg
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ClientMsg.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.msgId != null && Object.hasOwnProperty.call(m, "msgId")) {
                switch (m.msgId) {
                default:
                    return "msgId: enum value expected";
                case 0:
                case 101:
                case 102:
                case 103:
                case 104:
                case 105:
                case 106:
                case 107:
                case 108:
                case 150:
                case 152:
                case 154:
                case 156:
                case 158:
                case 162:
                case 201:
                case 202:
                case 203:
                case 204:
                case 250:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 307:
                case 308:
                case 350:
                case 352:
                case 354:
                case 356:
                case 358:
                case 360:
                case 401:
                case 402:
                case 403:
                case 404:
                case 450:
                case 701:
                case 702:
                case 801:
                case 802:
                case 803:
                case 804:
                case 850:
                case 901:
                case 902:
                case 903:
                case 904:
                    break;
                }
            }
            if (m.body != null && Object.hasOwnProperty.call(m, "body")) {
                if (!(m.body && typeof m.body.length === "number" || $util.isString(m.body)))
                    return "body: buffer expected";
            }
            return null;
        };

        /**
         * Creates a ClientMsg message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ClientMsg
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ClientMsg} ClientMsg
         */
        ClientMsg.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ClientMsg)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ClientMsg: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ClientMsg();
            switch (d.msgId) {
            default:
                if (typeof d.msgId === "number") {
                    m.msgId = d.msgId;
                    break;
                }
                break;
            case "MsgNone":
            case 0:
                m.msgId = 0;
                break;
            case "MsgHeartBeatReq":
            case 101:
                m.msgId = 101;
                break;
            case "MsgHeartBeatResp":
            case 102:
                m.msgId = 102;
                break;
            case "MsgAccountLoginReq":
            case 103:
                m.msgId = 103;
                break;
            case "MsgAccountLoginResp":
            case 104:
                m.msgId = 104;
                break;
            case "MsgSectorListReq":
            case 105:
                m.msgId = 105;
                break;
            case "MsgSectorListResp":
            case 106:
                m.msgId = 106;
                break;
            case "MsgPlayerLoginReq":
            case 107:
                m.msgId = 107;
                break;
            case "MsgPlayerLoginResp":
            case 108:
                m.msgId = 108;
                break;
            case "MsgAccountFailPush":
            case 150:
                m.msgId = 150;
                break;
            case "MsgAccountLogoutPush":
            case 152:
                m.msgId = 152;
                break;
            case "MsgPlayerLoginFinishPush":
            case 154:
                m.msgId = 154;
                break;
            case "MsgPlayerInfoPush":
            case 156:
                m.msgId = 156;
                break;
            case "MsgGameTimeSyncPush":
            case 158:
                m.msgId = 158;
                break;
            case "MsgPlayerDayChangedPush":
            case 162:
                m.msgId = 162;
                break;
            case "MsgGomokuMatchStartReq":
            case 201:
                m.msgId = 201;
                break;
            case "MsgGomokuMatchStartResp":
            case 202:
                m.msgId = 202;
                break;
            case "MsgGomokuMatchCancelReq":
            case 203:
                m.msgId = 203;
                break;
            case "MsgGomokuMatchCancelResp":
            case 204:
                m.msgId = 204;
                break;
            case "MsgGomokuMatchSuccessPush":
            case 250:
                m.msgId = 250;
                break;
            case "MsgGomokuMoveReq":
            case 301:
                m.msgId = 301;
                break;
            case "MsgGomokuMoveResp":
            case 302:
                m.msgId = 302;
                break;
            case "MsgGomokuResignReq":
            case 303:
                m.msgId = 303;
                break;
            case "MsgGomokuResignResp":
            case 304:
                m.msgId = 304;
                break;
            case "MsgGomokuDrawOfferReq":
            case 305:
                m.msgId = 305;
                break;
            case "MsgGomokuDrawOfferResp":
            case 306:
                m.msgId = 306;
                break;
            case "MsgGomokuDrawRespondReq":
            case 307:
                m.msgId = 307;
                break;
            case "MsgGomokuDrawRespondResp":
            case 308:
                m.msgId = 308;
                break;
            case "MsgGomokuRoomSnapshotPush":
            case 350:
                m.msgId = 350;
                break;
            case "MsgGomokuMovePush":
            case 352:
                m.msgId = 352;
                break;
            case "MsgGomokuDrawOfferPush":
            case 354:
                m.msgId = 354;
                break;
            case "MsgGomokuDrawResultPush":
            case 356:
                m.msgId = 356;
                break;
            case "MsgGomokuGameOverPush":
            case 358:
                m.msgId = 358;
                break;
            case "MsgGomokuPlayerStatusPush":
            case 360:
                m.msgId = 360;
                break;
            case "MsgChatSendReq":
            case 401:
                m.msgId = 401;
                break;
            case "MsgChatSendResp":
            case 402:
                m.msgId = 402;
                break;
            case "MsgChatHistoryReq":
            case 403:
                m.msgId = 403;
                break;
            case "MsgChatHistoryResp":
            case 404:
                m.msgId = 404;
                break;
            case "MsgChatMessagePush":
            case 450:
                m.msgId = 450;
                break;
            case "MsgRankListReq":
            case 701:
                m.msgId = 701;
                break;
            case "MsgRankListResp":
            case 702:
                m.msgId = 702;
                break;
            case "MsgShopListReq":
            case 801:
                m.msgId = 801;
                break;
            case "MsgShopListResp":
            case 802:
                m.msgId = 802;
                break;
            case "MsgShopBuyReq":
            case 803:
                m.msgId = 803;
                break;
            case "MsgShopBuyResp":
            case 804:
                m.msgId = 804;
                break;
            case "MsgShopShelfPush":
            case 850:
                m.msgId = 850;
                break;
            case "MsgGomokuReplayListReq":
            case 901:
                m.msgId = 901;
                break;
            case "MsgGomokuReplayListResp":
            case 902:
                m.msgId = 902;
                break;
            case "MsgGomokuReplayPlayReq":
            case 903:
                m.msgId = 903;
                break;
            case "MsgGomokuReplayPlayResp":
            case 904:
                m.msgId = 904;
                break;
            }
            if (d.body != null) {
                if (typeof d.body === "string")
                    $util.base64.decode(d.body, m.body = $util.newBuffer($util.base64.length(d.body)), 0);
                else if (d.body.length >= 0)
                    m.body = d.body;
            }
            return m;
        };

        /**
         * Creates a plain object from a ClientMsg message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ClientMsg
         * @static
         * @param {proto.ClientMsg} m ClientMsg
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ClientMsg.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.msgId = o.enums === String ? "MsgNone" : 0;
                if (o.bytes === String)
                    d.body = "";
                else {
                    d.body = [];
                    if (o.bytes !== Array)
                        d.body = $util.newBuffer(d.body);
                }
            }
            if (m.msgId != null && Object.hasOwnProperty.call(m, "msgId")) {
                d.msgId = o.enums === String ? $root.proto.MsgId[m.msgId] === undefined ? m.msgId : $root.proto.MsgId[m.msgId] : m.msgId;
            }
            if (m.body != null && Object.hasOwnProperty.call(m, "body")) {
                d.body = o.bytes === String ? $util.base64.encode(m.body, 0, m.body.length) : o.bytes === Array ? Array.prototype.slice.call(m.body) : m.body;
            }
            return d;
        };

        /**
         * Converts this ClientMsg to JSON.
         * @function toJSON
         * @memberof proto.ClientMsg
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ClientMsg.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ClientMsg
         * @function getTypeUrl
         * @memberof proto.ClientMsg
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ClientMsg.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ClientMsg";
        };

        return ClientMsg;
    })();

    /**
     * LoginType enum.
     * @name proto.LoginType
     * @enum {number}
     * @property {number} LoginUnknown=0 LoginUnknown value
     * @property {number} LoginDebug=1 LoginDebug value
     */
    proto.LoginType = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "LoginUnknown"] = 0;
        values[valuesById[1] = "LoginDebug"] = 1;
        return values;
    })();

    proto.HeadProfile = (function() {

        /**
         * Properties of a HeadProfile.
         * @memberof proto
         * @interface IHeadProfile
         * @property {number|null} [avatarId] HeadProfile avatarId
         * @property {number|null} [frameId] HeadProfile frameId
         */

        /**
         * Constructs a new HeadProfile.
         * @memberof proto
         * @classdesc Represents a HeadProfile.
         * @implements IHeadProfile
         * @constructor
         * @param {proto.IHeadProfile=} [p] Properties to set
         */
        function HeadProfile(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * HeadProfile avatarId.
         * @member {number} avatarId
         * @memberof proto.HeadProfile
         * @instance
         */
        HeadProfile.prototype.avatarId = 0;

        /**
         * HeadProfile frameId.
         * @member {number} frameId
         * @memberof proto.HeadProfile
         * @instance
         */
        HeadProfile.prototype.frameId = 0;

        /**
         * Creates a new HeadProfile instance using the specified properties.
         * @function create
         * @memberof proto.HeadProfile
         * @static
         * @param {proto.IHeadProfile=} [properties] Properties to set
         * @returns {proto.HeadProfile} HeadProfile instance
         */
        HeadProfile.create = function create(properties) {
            return new HeadProfile(properties);
        };

        /**
         * Encodes the specified HeadProfile message. Does not implicitly {@link proto.HeadProfile.verify|verify} messages.
         * @function encode
         * @memberof proto.HeadProfile
         * @static
         * @param {proto.IHeadProfile} m HeadProfile message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeadProfile.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.avatarId != null && Object.hasOwnProperty.call(m, "avatarId"))
                w.uint32(8).int32(m.avatarId);
            if (m.frameId != null && Object.hasOwnProperty.call(m, "frameId"))
                w.uint32(16).int32(m.frameId);
            return w;
        };

        /**
         * Encodes the specified HeadProfile message, length delimited. Does not implicitly {@link proto.HeadProfile.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.HeadProfile
         * @static
         * @param {proto.IHeadProfile} message HeadProfile message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeadProfile.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a HeadProfile message from the specified reader or buffer.
         * @function decode
         * @memberof proto.HeadProfile
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.HeadProfile} HeadProfile
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeadProfile.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.HeadProfile();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.avatarId = r.int32();
                        break;
                    }
                case 2: {
                        m.frameId = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a HeadProfile message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.HeadProfile
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.HeadProfile} HeadProfile
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeadProfile.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a HeadProfile message.
         * @function verify
         * @memberof proto.HeadProfile
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        HeadProfile.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.avatarId != null && Object.hasOwnProperty.call(m, "avatarId")) {
                if (!$util.isInteger(m.avatarId))
                    return "avatarId: integer expected";
            }
            if (m.frameId != null && Object.hasOwnProperty.call(m, "frameId")) {
                if (!$util.isInteger(m.frameId))
                    return "frameId: integer expected";
            }
            return null;
        };

        /**
         * Creates a HeadProfile message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.HeadProfile
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.HeadProfile} HeadProfile
         */
        HeadProfile.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.HeadProfile)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.HeadProfile: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.HeadProfile();
            if (d.avatarId != null) {
                m.avatarId = d.avatarId | 0;
            }
            if (d.frameId != null) {
                m.frameId = d.frameId | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a HeadProfile message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.HeadProfile
         * @static
         * @param {proto.HeadProfile} m HeadProfile
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        HeadProfile.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.avatarId = 0;
                d.frameId = 0;
            }
            if (m.avatarId != null && Object.hasOwnProperty.call(m, "avatarId")) {
                d.avatarId = m.avatarId;
            }
            if (m.frameId != null && Object.hasOwnProperty.call(m, "frameId")) {
                d.frameId = m.frameId;
            }
            return d;
        };

        /**
         * Converts this HeadProfile to JSON.
         * @function toJSON
         * @memberof proto.HeadProfile
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        HeadProfile.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for HeadProfile
         * @function getTypeUrl
         * @memberof proto.HeadProfile
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        HeadProfile.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.HeadProfile";
        };

        return HeadProfile;
    })();

    proto.PlayerBrief = (function() {

        /**
         * Properties of a PlayerBrief.
         * @memberof proto
         * @interface IPlayerBrief
         * @property {number|Long|null} [playerId] PlayerBrief playerId
         * @property {string|null} [nickname] PlayerBrief nickname
         * @property {number|null} [score] PlayerBrief score
         * @property {number|Long|null} [beans] PlayerBrief beans
         * @property {boolean|null} [online] PlayerBrief online
         * @property {proto.IHeadProfile|null} [head] PlayerBrief head
         * @property {proto.IGomokuStatsBrief|null} [gomokuStats] PlayerBrief gomokuStats
         * @property {number|null} [sectorId] PlayerBrief sectorId
         */

        /**
         * Constructs a new PlayerBrief.
         * @memberof proto
         * @classdesc Represents a PlayerBrief.
         * @implements IPlayerBrief
         * @constructor
         * @param {proto.IPlayerBrief=} [p] Properties to set
         */
        function PlayerBrief(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerBrief playerId.
         * @member {number|Long} playerId
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * PlayerBrief nickname.
         * @member {string} nickname
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.nickname = "";

        /**
         * PlayerBrief score.
         * @member {number} score
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.score = 0;

        /**
         * PlayerBrief beans.
         * @member {number|Long} beans
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.beans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * PlayerBrief online.
         * @member {boolean} online
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.online = false;

        /**
         * PlayerBrief head.
         * @member {proto.IHeadProfile|null|undefined} head
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.head = null;

        /**
         * PlayerBrief gomokuStats.
         * @member {proto.IGomokuStatsBrief|null|undefined} gomokuStats
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.gomokuStats = null;

        /**
         * PlayerBrief sectorId.
         * @member {number} sectorId
         * @memberof proto.PlayerBrief
         * @instance
         */
        PlayerBrief.prototype.sectorId = 0;

        /**
         * Creates a new PlayerBrief instance using the specified properties.
         * @function create
         * @memberof proto.PlayerBrief
         * @static
         * @param {proto.IPlayerBrief=} [properties] Properties to set
         * @returns {proto.PlayerBrief} PlayerBrief instance
         */
        PlayerBrief.create = function create(properties) {
            return new PlayerBrief(properties);
        };

        /**
         * Encodes the specified PlayerBrief message. Does not implicitly {@link proto.PlayerBrief.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerBrief
         * @static
         * @param {proto.IPlayerBrief} m PlayerBrief message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerBrief.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(8).int64(m.playerId);
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname"))
                w.uint32(18).string(m.nickname);
            if (m.score != null && Object.hasOwnProperty.call(m, "score"))
                w.uint32(24).int32(m.score);
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans"))
                w.uint32(32).int64(m.beans);
            if (m.online != null && Object.hasOwnProperty.call(m, "online"))
                w.uint32(40).bool(m.online);
            if (m.head != null && Object.hasOwnProperty.call(m, "head"))
                $root.proto.HeadProfile.encode(m.head, w.uint32(50).fork(), q + 1).ldelim();
            if (m.gomokuStats != null && Object.hasOwnProperty.call(m, "gomokuStats"))
                $root.proto.GomokuStatsBrief.encode(m.gomokuStats, w.uint32(58).fork(), q + 1).ldelim();
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId"))
                w.uint32(64).int32(m.sectorId);
            return w;
        };

        /**
         * Encodes the specified PlayerBrief message, length delimited. Does not implicitly {@link proto.PlayerBrief.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerBrief
         * @static
         * @param {proto.IPlayerBrief} message PlayerBrief message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerBrief.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerBrief message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerBrief
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerBrief} PlayerBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerBrief.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerBrief();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.playerId = r.int64();
                        break;
                    }
                case 2: {
                        m.nickname = r.string();
                        break;
                    }
                case 3: {
                        m.score = r.int32();
                        break;
                    }
                case 4: {
                        m.beans = r.int64();
                        break;
                    }
                case 5: {
                        m.online = r.bool();
                        break;
                    }
                case 6: {
                        m.head = $root.proto.HeadProfile.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 7: {
                        m.gomokuStats = $root.proto.GomokuStatsBrief.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 8: {
                        m.sectorId = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerBrief message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerBrief
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerBrief} PlayerBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerBrief.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerBrief message.
         * @function verify
         * @memberof proto.PlayerBrief
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerBrief.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                if (!$util.isString(m.nickname))
                    return "nickname: string expected";
            }
            if (m.score != null && Object.hasOwnProperty.call(m, "score")) {
                if (!$util.isInteger(m.score))
                    return "score: integer expected";
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (!$util.isInteger(m.beans) && !(m.beans && $util.isInteger(m.beans.low) && $util.isInteger(m.beans.high)))
                    return "beans: integer|Long expected";
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                if (typeof m.online !== "boolean")
                    return "online: boolean expected";
            }
            if (m.head != null && Object.hasOwnProperty.call(m, "head")) {
                {
                    var e = $root.proto.HeadProfile.verify(m.head, n + 1);
                    if (e)
                        return "head." + e;
                }
            }
            if (m.gomokuStats != null && Object.hasOwnProperty.call(m, "gomokuStats")) {
                {
                    var e = $root.proto.GomokuStatsBrief.verify(m.gomokuStats, n + 1);
                    if (e)
                        return "gomokuStats." + e;
                }
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                if (!$util.isInteger(m.sectorId))
                    return "sectorId: integer expected";
            }
            return null;
        };

        /**
         * Creates a PlayerBrief message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerBrief
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerBrief} PlayerBrief
         */
        PlayerBrief.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerBrief)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerBrief: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerBrief();
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.nickname != null) {
                m.nickname = String(d.nickname);
            }
            if (d.score != null) {
                m.score = d.score | 0;
            }
            if (d.beans != null) {
                if ($util.Long)
                    m.beans = $util.Long.fromValue(d.beans, false);
                else if (typeof d.beans === "string")
                    m.beans = parseInt(d.beans, 10);
                else if (typeof d.beans === "number")
                    m.beans = d.beans;
                else if (typeof d.beans === "object")
                    m.beans = new $util.LongBits(d.beans.low >>> 0, d.beans.high >>> 0).toNumber();
            }
            if (d.online != null) {
                m.online = Boolean(d.online);
            }
            if (d.head != null) {
                if (!$util.isObject(d.head))
                    throw TypeError(".proto.PlayerBrief.head: object expected");
                m.head = $root.proto.HeadProfile.fromObject(d.head, n + 1);
            }
            if (d.gomokuStats != null) {
                if (!$util.isObject(d.gomokuStats))
                    throw TypeError(".proto.PlayerBrief.gomokuStats: object expected");
                m.gomokuStats = $root.proto.GomokuStatsBrief.fromObject(d.gomokuStats, n + 1);
            }
            if (d.sectorId != null) {
                m.sectorId = d.sectorId | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerBrief message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerBrief
         * @static
         * @param {proto.PlayerBrief} m PlayerBrief
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerBrief.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.nickname = "";
                d.score = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.beans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.beans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.online = false;
                d.head = null;
                d.gomokuStats = null;
                d.sectorId = 0;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                d.nickname = m.nickname;
            }
            if (m.score != null && Object.hasOwnProperty.call(m, "score")) {
                d.score = m.score;
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.beans = typeof m.beans === "number" ? BigInt(m.beans) : $util.Long.fromBits(m.beans.low >>> 0, m.beans.high >>> 0, false).toBigInt();
                else if (typeof m.beans === "number")
                    d.beans = o.longs === String ? String(m.beans) : m.beans;
                else
                    d.beans = o.longs === String ? $util.Long.prototype.toString.call(m.beans) : o.longs === Number ? new $util.LongBits(m.beans.low >>> 0, m.beans.high >>> 0).toNumber() : m.beans;
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                d.online = m.online;
            }
            if (m.head != null && Object.hasOwnProperty.call(m, "head")) {
                d.head = $root.proto.HeadProfile.toObject(m.head, o, q + 1);
            }
            if (m.gomokuStats != null && Object.hasOwnProperty.call(m, "gomokuStats")) {
                d.gomokuStats = $root.proto.GomokuStatsBrief.toObject(m.gomokuStats, o, q + 1);
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                d.sectorId = m.sectorId;
            }
            return d;
        };

        /**
         * Converts this PlayerBrief to JSON.
         * @function toJSON
         * @memberof proto.PlayerBrief
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerBrief.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerBrief
         * @function getTypeUrl
         * @memberof proto.PlayerBrief
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerBrief.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerBrief";
        };

        return PlayerBrief;
    })();

    proto.GomokuStatsBrief = (function() {

        /**
         * Properties of a GomokuStatsBrief.
         * @memberof proto
         * @interface IGomokuStatsBrief
         * @property {number|null} [wins] GomokuStatsBrief wins
         * @property {number|null} [losses] GomokuStatsBrief losses
         * @property {number|null} [draws] GomokuStatsBrief draws
         */

        /**
         * Constructs a new GomokuStatsBrief.
         * @memberof proto
         * @classdesc Represents a GomokuStatsBrief.
         * @implements IGomokuStatsBrief
         * @constructor
         * @param {proto.IGomokuStatsBrief=} [p] Properties to set
         */
        function GomokuStatsBrief(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuStatsBrief wins.
         * @member {number} wins
         * @memberof proto.GomokuStatsBrief
         * @instance
         */
        GomokuStatsBrief.prototype.wins = 0;

        /**
         * GomokuStatsBrief losses.
         * @member {number} losses
         * @memberof proto.GomokuStatsBrief
         * @instance
         */
        GomokuStatsBrief.prototype.losses = 0;

        /**
         * GomokuStatsBrief draws.
         * @member {number} draws
         * @memberof proto.GomokuStatsBrief
         * @instance
         */
        GomokuStatsBrief.prototype.draws = 0;

        /**
         * Creates a new GomokuStatsBrief instance using the specified properties.
         * @function create
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {proto.IGomokuStatsBrief=} [properties] Properties to set
         * @returns {proto.GomokuStatsBrief} GomokuStatsBrief instance
         */
        GomokuStatsBrief.create = function create(properties) {
            return new GomokuStatsBrief(properties);
        };

        /**
         * Encodes the specified GomokuStatsBrief message. Does not implicitly {@link proto.GomokuStatsBrief.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {proto.IGomokuStatsBrief} m GomokuStatsBrief message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuStatsBrief.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.wins != null && Object.hasOwnProperty.call(m, "wins"))
                w.uint32(8).int32(m.wins);
            if (m.losses != null && Object.hasOwnProperty.call(m, "losses"))
                w.uint32(16).int32(m.losses);
            if (m.draws != null && Object.hasOwnProperty.call(m, "draws"))
                w.uint32(24).int32(m.draws);
            return w;
        };

        /**
         * Encodes the specified GomokuStatsBrief message, length delimited. Does not implicitly {@link proto.GomokuStatsBrief.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {proto.IGomokuStatsBrief} message GomokuStatsBrief message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuStatsBrief.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuStatsBrief message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuStatsBrief} GomokuStatsBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuStatsBrief.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuStatsBrief();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.wins = r.int32();
                        break;
                    }
                case 2: {
                        m.losses = r.int32();
                        break;
                    }
                case 3: {
                        m.draws = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuStatsBrief message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuStatsBrief} GomokuStatsBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuStatsBrief.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuStatsBrief message.
         * @function verify
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuStatsBrief.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.wins != null && Object.hasOwnProperty.call(m, "wins")) {
                if (!$util.isInteger(m.wins))
                    return "wins: integer expected";
            }
            if (m.losses != null && Object.hasOwnProperty.call(m, "losses")) {
                if (!$util.isInteger(m.losses))
                    return "losses: integer expected";
            }
            if (m.draws != null && Object.hasOwnProperty.call(m, "draws")) {
                if (!$util.isInteger(m.draws))
                    return "draws: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuStatsBrief message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuStatsBrief} GomokuStatsBrief
         */
        GomokuStatsBrief.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuStatsBrief)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuStatsBrief: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuStatsBrief();
            if (d.wins != null) {
                m.wins = d.wins | 0;
            }
            if (d.losses != null) {
                m.losses = d.losses | 0;
            }
            if (d.draws != null) {
                m.draws = d.draws | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuStatsBrief message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {proto.GomokuStatsBrief} m GomokuStatsBrief
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuStatsBrief.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.wins = 0;
                d.losses = 0;
                d.draws = 0;
            }
            if (m.wins != null && Object.hasOwnProperty.call(m, "wins")) {
                d.wins = m.wins;
            }
            if (m.losses != null && Object.hasOwnProperty.call(m, "losses")) {
                d.losses = m.losses;
            }
            if (m.draws != null && Object.hasOwnProperty.call(m, "draws")) {
                d.draws = m.draws;
            }
            return d;
        };

        /**
         * Converts this GomokuStatsBrief to JSON.
         * @function toJSON
         * @memberof proto.GomokuStatsBrief
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuStatsBrief.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuStatsBrief
         * @function getTypeUrl
         * @memberof proto.GomokuStatsBrief
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuStatsBrief.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuStatsBrief";
        };

        return GomokuStatsBrief;
    })();

    proto.SectorInfo = (function() {

        /**
         * Properties of a SectorInfo.
         * @memberof proto
         * @interface ISectorInfo
         * @property {number|null} [sectorId] SectorInfo sectorId
         * @property {string|null} [sectorName] SectorInfo sectorName
         * @property {number|null} [status] SectorInfo status
         * @property {boolean|null} [hasRole] SectorInfo hasRole
         * @property {string|null} [roleNickname] SectorInfo roleNickname
         */

        /**
         * Constructs a new SectorInfo.
         * @memberof proto
         * @classdesc Represents a SectorInfo.
         * @implements ISectorInfo
         * @constructor
         * @param {proto.ISectorInfo=} [p] Properties to set
         */
        function SectorInfo(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * SectorInfo sectorId.
         * @member {number} sectorId
         * @memberof proto.SectorInfo
         * @instance
         */
        SectorInfo.prototype.sectorId = 0;

        /**
         * SectorInfo sectorName.
         * @member {string} sectorName
         * @memberof proto.SectorInfo
         * @instance
         */
        SectorInfo.prototype.sectorName = "";

        /**
         * SectorInfo status.
         * @member {number} status
         * @memberof proto.SectorInfo
         * @instance
         */
        SectorInfo.prototype.status = 0;

        /**
         * SectorInfo hasRole.
         * @member {boolean} hasRole
         * @memberof proto.SectorInfo
         * @instance
         */
        SectorInfo.prototype.hasRole = false;

        /**
         * SectorInfo roleNickname.
         * @member {string} roleNickname
         * @memberof proto.SectorInfo
         * @instance
         */
        SectorInfo.prototype.roleNickname = "";

        /**
         * Creates a new SectorInfo instance using the specified properties.
         * @function create
         * @memberof proto.SectorInfo
         * @static
         * @param {proto.ISectorInfo=} [properties] Properties to set
         * @returns {proto.SectorInfo} SectorInfo instance
         */
        SectorInfo.create = function create(properties) {
            return new SectorInfo(properties);
        };

        /**
         * Encodes the specified SectorInfo message. Does not implicitly {@link proto.SectorInfo.verify|verify} messages.
         * @function encode
         * @memberof proto.SectorInfo
         * @static
         * @param {proto.ISectorInfo} m SectorInfo message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorInfo.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId"))
                w.uint32(8).int32(m.sectorId);
            if (m.sectorName != null && Object.hasOwnProperty.call(m, "sectorName"))
                w.uint32(18).string(m.sectorName);
            if (m.status != null && Object.hasOwnProperty.call(m, "status"))
                w.uint32(24).int32(m.status);
            if (m.hasRole != null && Object.hasOwnProperty.call(m, "hasRole"))
                w.uint32(32).bool(m.hasRole);
            if (m.roleNickname != null && Object.hasOwnProperty.call(m, "roleNickname"))
                w.uint32(42).string(m.roleNickname);
            return w;
        };

        /**
         * Encodes the specified SectorInfo message, length delimited. Does not implicitly {@link proto.SectorInfo.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.SectorInfo
         * @static
         * @param {proto.ISectorInfo} message SectorInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorInfo.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a SectorInfo message from the specified reader or buffer.
         * @function decode
         * @memberof proto.SectorInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.SectorInfo} SectorInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorInfo.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.SectorInfo();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.sectorId = r.int32();
                        break;
                    }
                case 2: {
                        m.sectorName = r.string();
                        break;
                    }
                case 3: {
                        m.status = r.int32();
                        break;
                    }
                case 4: {
                        m.hasRole = r.bool();
                        break;
                    }
                case 5: {
                        m.roleNickname = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a SectorInfo message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.SectorInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.SectorInfo} SectorInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorInfo.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a SectorInfo message.
         * @function verify
         * @memberof proto.SectorInfo
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        SectorInfo.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                if (!$util.isInteger(m.sectorId))
                    return "sectorId: integer expected";
            }
            if (m.sectorName != null && Object.hasOwnProperty.call(m, "sectorName")) {
                if (!$util.isString(m.sectorName))
                    return "sectorName: string expected";
            }
            if (m.status != null && Object.hasOwnProperty.call(m, "status")) {
                if (!$util.isInteger(m.status))
                    return "status: integer expected";
            }
            if (m.hasRole != null && Object.hasOwnProperty.call(m, "hasRole")) {
                if (typeof m.hasRole !== "boolean")
                    return "hasRole: boolean expected";
            }
            if (m.roleNickname != null && Object.hasOwnProperty.call(m, "roleNickname")) {
                if (!$util.isString(m.roleNickname))
                    return "roleNickname: string expected";
            }
            return null;
        };

        /**
         * Creates a SectorInfo message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.SectorInfo
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.SectorInfo} SectorInfo
         */
        SectorInfo.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.SectorInfo)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.SectorInfo: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.SectorInfo();
            if (d.sectorId != null) {
                m.sectorId = d.sectorId | 0;
            }
            if (d.sectorName != null) {
                m.sectorName = String(d.sectorName);
            }
            if (d.status != null) {
                m.status = d.status | 0;
            }
            if (d.hasRole != null) {
                m.hasRole = Boolean(d.hasRole);
            }
            if (d.roleNickname != null) {
                m.roleNickname = String(d.roleNickname);
            }
            return m;
        };

        /**
         * Creates a plain object from a SectorInfo message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.SectorInfo
         * @static
         * @param {proto.SectorInfo} m SectorInfo
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        SectorInfo.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.sectorId = 0;
                d.sectorName = "";
                d.status = 0;
                d.hasRole = false;
                d.roleNickname = "";
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                d.sectorId = m.sectorId;
            }
            if (m.sectorName != null && Object.hasOwnProperty.call(m, "sectorName")) {
                d.sectorName = m.sectorName;
            }
            if (m.status != null && Object.hasOwnProperty.call(m, "status")) {
                d.status = m.status;
            }
            if (m.hasRole != null && Object.hasOwnProperty.call(m, "hasRole")) {
                d.hasRole = m.hasRole;
            }
            if (m.roleNickname != null && Object.hasOwnProperty.call(m, "roleNickname")) {
                d.roleNickname = m.roleNickname;
            }
            return d;
        };

        /**
         * Converts this SectorInfo to JSON.
         * @function toJSON
         * @memberof proto.SectorInfo
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        SectorInfo.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for SectorInfo
         * @function getTypeUrl
         * @memberof proto.SectorInfo
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        SectorInfo.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.SectorInfo";
        };

        return SectorInfo;
    })();

    /**
     * MsgId enum.
     * @name proto.MsgId
     * @enum {number}
     * @property {number} MsgNone=0 MsgNone value
     * @property {number} MsgHeartBeatReq=101 MsgHeartBeatReq value
     * @property {number} MsgHeartBeatResp=102 MsgHeartBeatResp value
     * @property {number} MsgAccountLoginReq=103 MsgAccountLoginReq value
     * @property {number} MsgAccountLoginResp=104 MsgAccountLoginResp value
     * @property {number} MsgSectorListReq=105 MsgSectorListReq value
     * @property {number} MsgSectorListResp=106 MsgSectorListResp value
     * @property {number} MsgPlayerLoginReq=107 MsgPlayerLoginReq value
     * @property {number} MsgPlayerLoginResp=108 MsgPlayerLoginResp value
     * @property {number} MsgAccountFailPush=150 MsgAccountFailPush value
     * @property {number} MsgAccountLogoutPush=152 MsgAccountLogoutPush value
     * @property {number} MsgPlayerLoginFinishPush=154 MsgPlayerLoginFinishPush value
     * @property {number} MsgPlayerInfoPush=156 MsgPlayerInfoPush value
     * @property {number} MsgGameTimeSyncPush=158 MsgGameTimeSyncPush value
     * @property {number} MsgPlayerDayChangedPush=162 MsgPlayerDayChangedPush value
     * @property {number} MsgGomokuMatchStartReq=201 MsgGomokuMatchStartReq value
     * @property {number} MsgGomokuMatchStartResp=202 MsgGomokuMatchStartResp value
     * @property {number} MsgGomokuMatchCancelReq=203 MsgGomokuMatchCancelReq value
     * @property {number} MsgGomokuMatchCancelResp=204 MsgGomokuMatchCancelResp value
     * @property {number} MsgGomokuMatchSuccessPush=250 MsgGomokuMatchSuccessPush value
     * @property {number} MsgGomokuMoveReq=301 MsgGomokuMoveReq value
     * @property {number} MsgGomokuMoveResp=302 MsgGomokuMoveResp value
     * @property {number} MsgGomokuResignReq=303 MsgGomokuResignReq value
     * @property {number} MsgGomokuResignResp=304 MsgGomokuResignResp value
     * @property {number} MsgGomokuDrawOfferReq=305 MsgGomokuDrawOfferReq value
     * @property {number} MsgGomokuDrawOfferResp=306 MsgGomokuDrawOfferResp value
     * @property {number} MsgGomokuDrawRespondReq=307 MsgGomokuDrawRespondReq value
     * @property {number} MsgGomokuDrawRespondResp=308 MsgGomokuDrawRespondResp value
     * @property {number} MsgGomokuRoomSnapshotPush=350 MsgGomokuRoomSnapshotPush value
     * @property {number} MsgGomokuMovePush=352 MsgGomokuMovePush value
     * @property {number} MsgGomokuDrawOfferPush=354 MsgGomokuDrawOfferPush value
     * @property {number} MsgGomokuDrawResultPush=356 MsgGomokuDrawResultPush value
     * @property {number} MsgGomokuGameOverPush=358 MsgGomokuGameOverPush value
     * @property {number} MsgGomokuPlayerStatusPush=360 MsgGomokuPlayerStatusPush value
     * @property {number} MsgChatSendReq=401 MsgChatSendReq value
     * @property {number} MsgChatSendResp=402 MsgChatSendResp value
     * @property {number} MsgChatHistoryReq=403 MsgChatHistoryReq value
     * @property {number} MsgChatHistoryResp=404 MsgChatHistoryResp value
     * @property {number} MsgChatMessagePush=450 MsgChatMessagePush value
     * @property {number} MsgRankListReq=701 MsgRankListReq value
     * @property {number} MsgRankListResp=702 MsgRankListResp value
     * @property {number} MsgShopListReq=801 MsgShopListReq value
     * @property {number} MsgShopListResp=802 MsgShopListResp value
     * @property {number} MsgShopBuyReq=803 MsgShopBuyReq value
     * @property {number} MsgShopBuyResp=804 MsgShopBuyResp value
     * @property {number} MsgShopShelfPush=850 MsgShopShelfPush value
     * @property {number} MsgGomokuReplayListReq=901 MsgGomokuReplayListReq value
     * @property {number} MsgGomokuReplayListResp=902 MsgGomokuReplayListResp value
     * @property {number} MsgGomokuReplayPlayReq=903 MsgGomokuReplayPlayReq value
     * @property {number} MsgGomokuReplayPlayResp=904 MsgGomokuReplayPlayResp value
     */
    proto.MsgId = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "MsgNone"] = 0;
        values[valuesById[101] = "MsgHeartBeatReq"] = 101;
        values[valuesById[102] = "MsgHeartBeatResp"] = 102;
        values[valuesById[103] = "MsgAccountLoginReq"] = 103;
        values[valuesById[104] = "MsgAccountLoginResp"] = 104;
        values[valuesById[105] = "MsgSectorListReq"] = 105;
        values[valuesById[106] = "MsgSectorListResp"] = 106;
        values[valuesById[107] = "MsgPlayerLoginReq"] = 107;
        values[valuesById[108] = "MsgPlayerLoginResp"] = 108;
        values[valuesById[150] = "MsgAccountFailPush"] = 150;
        values[valuesById[152] = "MsgAccountLogoutPush"] = 152;
        values[valuesById[154] = "MsgPlayerLoginFinishPush"] = 154;
        values[valuesById[156] = "MsgPlayerInfoPush"] = 156;
        values[valuesById[158] = "MsgGameTimeSyncPush"] = 158;
        values[valuesById[162] = "MsgPlayerDayChangedPush"] = 162;
        values[valuesById[201] = "MsgGomokuMatchStartReq"] = 201;
        values[valuesById[202] = "MsgGomokuMatchStartResp"] = 202;
        values[valuesById[203] = "MsgGomokuMatchCancelReq"] = 203;
        values[valuesById[204] = "MsgGomokuMatchCancelResp"] = 204;
        values[valuesById[250] = "MsgGomokuMatchSuccessPush"] = 250;
        values[valuesById[301] = "MsgGomokuMoveReq"] = 301;
        values[valuesById[302] = "MsgGomokuMoveResp"] = 302;
        values[valuesById[303] = "MsgGomokuResignReq"] = 303;
        values[valuesById[304] = "MsgGomokuResignResp"] = 304;
        values[valuesById[305] = "MsgGomokuDrawOfferReq"] = 305;
        values[valuesById[306] = "MsgGomokuDrawOfferResp"] = 306;
        values[valuesById[307] = "MsgGomokuDrawRespondReq"] = 307;
        values[valuesById[308] = "MsgGomokuDrawRespondResp"] = 308;
        values[valuesById[350] = "MsgGomokuRoomSnapshotPush"] = 350;
        values[valuesById[352] = "MsgGomokuMovePush"] = 352;
        values[valuesById[354] = "MsgGomokuDrawOfferPush"] = 354;
        values[valuesById[356] = "MsgGomokuDrawResultPush"] = 356;
        values[valuesById[358] = "MsgGomokuGameOverPush"] = 358;
        values[valuesById[360] = "MsgGomokuPlayerStatusPush"] = 360;
        values[valuesById[401] = "MsgChatSendReq"] = 401;
        values[valuesById[402] = "MsgChatSendResp"] = 402;
        values[valuesById[403] = "MsgChatHistoryReq"] = 403;
        values[valuesById[404] = "MsgChatHistoryResp"] = 404;
        values[valuesById[450] = "MsgChatMessagePush"] = 450;
        values[valuesById[701] = "MsgRankListReq"] = 701;
        values[valuesById[702] = "MsgRankListResp"] = 702;
        values[valuesById[801] = "MsgShopListReq"] = 801;
        values[valuesById[802] = "MsgShopListResp"] = 802;
        values[valuesById[803] = "MsgShopBuyReq"] = 803;
        values[valuesById[804] = "MsgShopBuyResp"] = 804;
        values[valuesById[850] = "MsgShopShelfPush"] = 850;
        values[valuesById[901] = "MsgGomokuReplayListReq"] = 901;
        values[valuesById[902] = "MsgGomokuReplayListResp"] = 902;
        values[valuesById[903] = "MsgGomokuReplayPlayReq"] = 903;
        values[valuesById[904] = "MsgGomokuReplayPlayResp"] = 904;
        return values;
    })();

    proto.GomokuMatchStartReq = (function() {

        /**
         * Properties of a GomokuMatchStartReq.
         * @memberof proto
         * @interface IGomokuMatchStartReq
         */

        /**
         * Constructs a new GomokuMatchStartReq.
         * @memberof proto
         * @classdesc Represents a GomokuMatchStartReq.
         * @implements IGomokuMatchStartReq
         * @constructor
         * @param {proto.IGomokuMatchStartReq=} [p] Properties to set
         */
        function GomokuMatchStartReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new GomokuMatchStartReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {proto.IGomokuMatchStartReq=} [properties] Properties to set
         * @returns {proto.GomokuMatchStartReq} GomokuMatchStartReq instance
         */
        GomokuMatchStartReq.create = function create(properties) {
            return new GomokuMatchStartReq(properties);
        };

        /**
         * Encodes the specified GomokuMatchStartReq message. Does not implicitly {@link proto.GomokuMatchStartReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {proto.IGomokuMatchStartReq} m GomokuMatchStartReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchStartReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified GomokuMatchStartReq message, length delimited. Does not implicitly {@link proto.GomokuMatchStartReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {proto.IGomokuMatchStartReq} message GomokuMatchStartReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchStartReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMatchStartReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMatchStartReq} GomokuMatchStartReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchStartReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMatchStartReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMatchStartReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMatchStartReq} GomokuMatchStartReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchStartReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMatchStartReq message.
         * @function verify
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMatchStartReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a GomokuMatchStartReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMatchStartReq} GomokuMatchStartReq
         */
        GomokuMatchStartReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMatchStartReq)
                return d;
            return new $root.proto.GomokuMatchStartReq();
        };

        /**
         * Creates a plain object from a GomokuMatchStartReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {proto.GomokuMatchStartReq} m GomokuMatchStartReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMatchStartReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this GomokuMatchStartReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuMatchStartReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMatchStartReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMatchStartReq
         * @function getTypeUrl
         * @memberof proto.GomokuMatchStartReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMatchStartReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMatchStartReq";
        };

        return GomokuMatchStartReq;
    })();

    proto.GomokuMatchStartResp = (function() {

        /**
         * Properties of a GomokuMatchStartResp.
         * @memberof proto
         * @interface IGomokuMatchStartResp
         * @property {proto.ErrorCode|null} [code] GomokuMatchStartResp code
         * @property {number|Long|null} [remainBeans] GomokuMatchStartResp remainBeans
         * @property {number|null} [queueSize] GomokuMatchStartResp queueSize
         */

        /**
         * Constructs a new GomokuMatchStartResp.
         * @memberof proto
         * @classdesc Represents a GomokuMatchStartResp.
         * @implements IGomokuMatchStartResp
         * @constructor
         * @param {proto.IGomokuMatchStartResp=} [p] Properties to set
         */
        function GomokuMatchStartResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMatchStartResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuMatchStartResp
         * @instance
         */
        GomokuMatchStartResp.prototype.code = 0;

        /**
         * GomokuMatchStartResp remainBeans.
         * @member {number|Long} remainBeans
         * @memberof proto.GomokuMatchStartResp
         * @instance
         */
        GomokuMatchStartResp.prototype.remainBeans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuMatchStartResp queueSize.
         * @member {number} queueSize
         * @memberof proto.GomokuMatchStartResp
         * @instance
         */
        GomokuMatchStartResp.prototype.queueSize = 0;

        /**
         * Creates a new GomokuMatchStartResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {proto.IGomokuMatchStartResp=} [properties] Properties to set
         * @returns {proto.GomokuMatchStartResp} GomokuMatchStartResp instance
         */
        GomokuMatchStartResp.create = function create(properties) {
            return new GomokuMatchStartResp(properties);
        };

        /**
         * Encodes the specified GomokuMatchStartResp message. Does not implicitly {@link proto.GomokuMatchStartResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {proto.IGomokuMatchStartResp} m GomokuMatchStartResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchStartResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans"))
                w.uint32(16).int64(m.remainBeans);
            if (m.queueSize != null && Object.hasOwnProperty.call(m, "queueSize"))
                w.uint32(24).int32(m.queueSize);
            return w;
        };

        /**
         * Encodes the specified GomokuMatchStartResp message, length delimited. Does not implicitly {@link proto.GomokuMatchStartResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {proto.IGomokuMatchStartResp} message GomokuMatchStartResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchStartResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMatchStartResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMatchStartResp} GomokuMatchStartResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchStartResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMatchStartResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.remainBeans = r.int64();
                        break;
                    }
                case 3: {
                        m.queueSize = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMatchStartResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMatchStartResp} GomokuMatchStartResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchStartResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMatchStartResp message.
         * @function verify
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMatchStartResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans")) {
                if (!$util.isInteger(m.remainBeans) && !(m.remainBeans && $util.isInteger(m.remainBeans.low) && $util.isInteger(m.remainBeans.high)))
                    return "remainBeans: integer|Long expected";
            }
            if (m.queueSize != null && Object.hasOwnProperty.call(m, "queueSize")) {
                if (!$util.isInteger(m.queueSize))
                    return "queueSize: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuMatchStartResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMatchStartResp} GomokuMatchStartResp
         */
        GomokuMatchStartResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMatchStartResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMatchStartResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMatchStartResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.remainBeans != null) {
                if ($util.Long)
                    m.remainBeans = $util.Long.fromValue(d.remainBeans, false);
                else if (typeof d.remainBeans === "string")
                    m.remainBeans = parseInt(d.remainBeans, 10);
                else if (typeof d.remainBeans === "number")
                    m.remainBeans = d.remainBeans;
                else if (typeof d.remainBeans === "object")
                    m.remainBeans = new $util.LongBits(d.remainBeans.low >>> 0, d.remainBeans.high >>> 0).toNumber();
            }
            if (d.queueSize != null) {
                m.queueSize = d.queueSize | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMatchStartResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {proto.GomokuMatchStartResp} m GomokuMatchStartResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMatchStartResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.remainBeans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.remainBeans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.queueSize = 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.remainBeans = typeof m.remainBeans === "number" ? BigInt(m.remainBeans) : $util.Long.fromBits(m.remainBeans.low >>> 0, m.remainBeans.high >>> 0, false).toBigInt();
                else if (typeof m.remainBeans === "number")
                    d.remainBeans = o.longs === String ? String(m.remainBeans) : m.remainBeans;
                else
                    d.remainBeans = o.longs === String ? $util.Long.prototype.toString.call(m.remainBeans) : o.longs === Number ? new $util.LongBits(m.remainBeans.low >>> 0, m.remainBeans.high >>> 0).toNumber() : m.remainBeans;
            }
            if (m.queueSize != null && Object.hasOwnProperty.call(m, "queueSize")) {
                d.queueSize = m.queueSize;
            }
            return d;
        };

        /**
         * Converts this GomokuMatchStartResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuMatchStartResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMatchStartResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMatchStartResp
         * @function getTypeUrl
         * @memberof proto.GomokuMatchStartResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMatchStartResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMatchStartResp";
        };

        return GomokuMatchStartResp;
    })();

    proto.GomokuMatchCancelReq = (function() {

        /**
         * Properties of a GomokuMatchCancelReq.
         * @memberof proto
         * @interface IGomokuMatchCancelReq
         */

        /**
         * Constructs a new GomokuMatchCancelReq.
         * @memberof proto
         * @classdesc Represents a GomokuMatchCancelReq.
         * @implements IGomokuMatchCancelReq
         * @constructor
         * @param {proto.IGomokuMatchCancelReq=} [p] Properties to set
         */
        function GomokuMatchCancelReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new GomokuMatchCancelReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {proto.IGomokuMatchCancelReq=} [properties] Properties to set
         * @returns {proto.GomokuMatchCancelReq} GomokuMatchCancelReq instance
         */
        GomokuMatchCancelReq.create = function create(properties) {
            return new GomokuMatchCancelReq(properties);
        };

        /**
         * Encodes the specified GomokuMatchCancelReq message. Does not implicitly {@link proto.GomokuMatchCancelReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {proto.IGomokuMatchCancelReq} m GomokuMatchCancelReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchCancelReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified GomokuMatchCancelReq message, length delimited. Does not implicitly {@link proto.GomokuMatchCancelReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {proto.IGomokuMatchCancelReq} message GomokuMatchCancelReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchCancelReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMatchCancelReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMatchCancelReq} GomokuMatchCancelReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchCancelReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMatchCancelReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMatchCancelReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMatchCancelReq} GomokuMatchCancelReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchCancelReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMatchCancelReq message.
         * @function verify
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMatchCancelReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a GomokuMatchCancelReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMatchCancelReq} GomokuMatchCancelReq
         */
        GomokuMatchCancelReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMatchCancelReq)
                return d;
            return new $root.proto.GomokuMatchCancelReq();
        };

        /**
         * Creates a plain object from a GomokuMatchCancelReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {proto.GomokuMatchCancelReq} m GomokuMatchCancelReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMatchCancelReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this GomokuMatchCancelReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuMatchCancelReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMatchCancelReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMatchCancelReq
         * @function getTypeUrl
         * @memberof proto.GomokuMatchCancelReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMatchCancelReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMatchCancelReq";
        };

        return GomokuMatchCancelReq;
    })();

    proto.GomokuMatchCancelResp = (function() {

        /**
         * Properties of a GomokuMatchCancelResp.
         * @memberof proto
         * @interface IGomokuMatchCancelResp
         * @property {proto.ErrorCode|null} [code] GomokuMatchCancelResp code
         * @property {number|Long|null} [remainBeans] GomokuMatchCancelResp remainBeans
         */

        /**
         * Constructs a new GomokuMatchCancelResp.
         * @memberof proto
         * @classdesc Represents a GomokuMatchCancelResp.
         * @implements IGomokuMatchCancelResp
         * @constructor
         * @param {proto.IGomokuMatchCancelResp=} [p] Properties to set
         */
        function GomokuMatchCancelResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMatchCancelResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuMatchCancelResp
         * @instance
         */
        GomokuMatchCancelResp.prototype.code = 0;

        /**
         * GomokuMatchCancelResp remainBeans.
         * @member {number|Long} remainBeans
         * @memberof proto.GomokuMatchCancelResp
         * @instance
         */
        GomokuMatchCancelResp.prototype.remainBeans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new GomokuMatchCancelResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {proto.IGomokuMatchCancelResp=} [properties] Properties to set
         * @returns {proto.GomokuMatchCancelResp} GomokuMatchCancelResp instance
         */
        GomokuMatchCancelResp.create = function create(properties) {
            return new GomokuMatchCancelResp(properties);
        };

        /**
         * Encodes the specified GomokuMatchCancelResp message. Does not implicitly {@link proto.GomokuMatchCancelResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {proto.IGomokuMatchCancelResp} m GomokuMatchCancelResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchCancelResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans"))
                w.uint32(16).int64(m.remainBeans);
            return w;
        };

        /**
         * Encodes the specified GomokuMatchCancelResp message, length delimited. Does not implicitly {@link proto.GomokuMatchCancelResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {proto.IGomokuMatchCancelResp} message GomokuMatchCancelResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchCancelResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMatchCancelResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMatchCancelResp} GomokuMatchCancelResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchCancelResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMatchCancelResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.remainBeans = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMatchCancelResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMatchCancelResp} GomokuMatchCancelResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchCancelResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMatchCancelResp message.
         * @function verify
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMatchCancelResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans")) {
                if (!$util.isInteger(m.remainBeans) && !(m.remainBeans && $util.isInteger(m.remainBeans.low) && $util.isInteger(m.remainBeans.high)))
                    return "remainBeans: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a GomokuMatchCancelResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMatchCancelResp} GomokuMatchCancelResp
         */
        GomokuMatchCancelResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMatchCancelResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMatchCancelResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMatchCancelResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.remainBeans != null) {
                if ($util.Long)
                    m.remainBeans = $util.Long.fromValue(d.remainBeans, false);
                else if (typeof d.remainBeans === "string")
                    m.remainBeans = parseInt(d.remainBeans, 10);
                else if (typeof d.remainBeans === "number")
                    m.remainBeans = d.remainBeans;
                else if (typeof d.remainBeans === "object")
                    m.remainBeans = new $util.LongBits(d.remainBeans.low >>> 0, d.remainBeans.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMatchCancelResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {proto.GomokuMatchCancelResp} m GomokuMatchCancelResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMatchCancelResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.remainBeans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.remainBeans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.remainBeans != null && Object.hasOwnProperty.call(m, "remainBeans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.remainBeans = typeof m.remainBeans === "number" ? BigInt(m.remainBeans) : $util.Long.fromBits(m.remainBeans.low >>> 0, m.remainBeans.high >>> 0, false).toBigInt();
                else if (typeof m.remainBeans === "number")
                    d.remainBeans = o.longs === String ? String(m.remainBeans) : m.remainBeans;
                else
                    d.remainBeans = o.longs === String ? $util.Long.prototype.toString.call(m.remainBeans) : o.longs === Number ? new $util.LongBits(m.remainBeans.low >>> 0, m.remainBeans.high >>> 0).toNumber() : m.remainBeans;
            }
            return d;
        };

        /**
         * Converts this GomokuMatchCancelResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuMatchCancelResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMatchCancelResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMatchCancelResp
         * @function getTypeUrl
         * @memberof proto.GomokuMatchCancelResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMatchCancelResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMatchCancelResp";
        };

        return GomokuMatchCancelResp;
    })();

    proto.GomokuMoveReq = (function() {

        /**
         * Properties of a GomokuMoveReq.
         * @memberof proto
         * @interface IGomokuMoveReq
         * @property {number|null} [x] GomokuMoveReq x
         * @property {number|null} [y] GomokuMoveReq y
         */

        /**
         * Constructs a new GomokuMoveReq.
         * @memberof proto
         * @classdesc Represents a GomokuMoveReq.
         * @implements IGomokuMoveReq
         * @constructor
         * @param {proto.IGomokuMoveReq=} [p] Properties to set
         */
        function GomokuMoveReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMoveReq x.
         * @member {number} x
         * @memberof proto.GomokuMoveReq
         * @instance
         */
        GomokuMoveReq.prototype.x = 0;

        /**
         * GomokuMoveReq y.
         * @member {number} y
         * @memberof proto.GomokuMoveReq
         * @instance
         */
        GomokuMoveReq.prototype.y = 0;

        /**
         * Creates a new GomokuMoveReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {proto.IGomokuMoveReq=} [properties] Properties to set
         * @returns {proto.GomokuMoveReq} GomokuMoveReq instance
         */
        GomokuMoveReq.create = function create(properties) {
            return new GomokuMoveReq(properties);
        };

        /**
         * Encodes the specified GomokuMoveReq message. Does not implicitly {@link proto.GomokuMoveReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {proto.IGomokuMoveReq} m GomokuMoveReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.x != null && Object.hasOwnProperty.call(m, "x"))
                w.uint32(8).int32(m.x);
            if (m.y != null && Object.hasOwnProperty.call(m, "y"))
                w.uint32(16).int32(m.y);
            return w;
        };

        /**
         * Encodes the specified GomokuMoveReq message, length delimited. Does not implicitly {@link proto.GomokuMoveReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {proto.IGomokuMoveReq} message GomokuMoveReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMoveReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMoveReq} GomokuMoveReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMoveReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.x = r.int32();
                        break;
                    }
                case 2: {
                        m.y = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMoveReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMoveReq} GomokuMoveReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMoveReq message.
         * @function verify
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMoveReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                if (!$util.isInteger(m.x))
                    return "x: integer expected";
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                if (!$util.isInteger(m.y))
                    return "y: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuMoveReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMoveReq} GomokuMoveReq
         */
        GomokuMoveReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMoveReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMoveReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMoveReq();
            if (d.x != null) {
                m.x = d.x | 0;
            }
            if (d.y != null) {
                m.y = d.y | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMoveReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {proto.GomokuMoveReq} m GomokuMoveReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMoveReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.x = 0;
                d.y = 0;
            }
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                d.x = m.x;
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                d.y = m.y;
            }
            return d;
        };

        /**
         * Converts this GomokuMoveReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuMoveReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMoveReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMoveReq
         * @function getTypeUrl
         * @memberof proto.GomokuMoveReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMoveReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMoveReq";
        };

        return GomokuMoveReq;
    })();

    proto.GomokuMoveResp = (function() {

        /**
         * Properties of a GomokuMoveResp.
         * @memberof proto
         * @interface IGomokuMoveResp
         * @property {proto.ErrorCode|null} [code] GomokuMoveResp code
         */

        /**
         * Constructs a new GomokuMoveResp.
         * @memberof proto
         * @classdesc Represents a GomokuMoveResp.
         * @implements IGomokuMoveResp
         * @constructor
         * @param {proto.IGomokuMoveResp=} [p] Properties to set
         */
        function GomokuMoveResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMoveResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuMoveResp
         * @instance
         */
        GomokuMoveResp.prototype.code = 0;

        /**
         * Creates a new GomokuMoveResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {proto.IGomokuMoveResp=} [properties] Properties to set
         * @returns {proto.GomokuMoveResp} GomokuMoveResp instance
         */
        GomokuMoveResp.create = function create(properties) {
            return new GomokuMoveResp(properties);
        };

        /**
         * Encodes the specified GomokuMoveResp message. Does not implicitly {@link proto.GomokuMoveResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {proto.IGomokuMoveResp} m GomokuMoveResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            return w;
        };

        /**
         * Encodes the specified GomokuMoveResp message, length delimited. Does not implicitly {@link proto.GomokuMoveResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {proto.IGomokuMoveResp} message GomokuMoveResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMoveResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMoveResp} GomokuMoveResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMoveResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMoveResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMoveResp} GomokuMoveResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMoveResp message.
         * @function verify
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMoveResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuMoveResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMoveResp} GomokuMoveResp
         */
        GomokuMoveResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMoveResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMoveResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMoveResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMoveResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {proto.GomokuMoveResp} m GomokuMoveResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMoveResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            return d;
        };

        /**
         * Converts this GomokuMoveResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuMoveResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMoveResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMoveResp
         * @function getTypeUrl
         * @memberof proto.GomokuMoveResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMoveResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMoveResp";
        };

        return GomokuMoveResp;
    })();

    proto.GomokuResignReq = (function() {

        /**
         * Properties of a GomokuResignReq.
         * @memberof proto
         * @interface IGomokuResignReq
         */

        /**
         * Constructs a new GomokuResignReq.
         * @memberof proto
         * @classdesc Represents a GomokuResignReq.
         * @implements IGomokuResignReq
         * @constructor
         * @param {proto.IGomokuResignReq=} [p] Properties to set
         */
        function GomokuResignReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new GomokuResignReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuResignReq
         * @static
         * @param {proto.IGomokuResignReq=} [properties] Properties to set
         * @returns {proto.GomokuResignReq} GomokuResignReq instance
         */
        GomokuResignReq.create = function create(properties) {
            return new GomokuResignReq(properties);
        };

        /**
         * Encodes the specified GomokuResignReq message. Does not implicitly {@link proto.GomokuResignReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuResignReq
         * @static
         * @param {proto.IGomokuResignReq} m GomokuResignReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuResignReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified GomokuResignReq message, length delimited. Does not implicitly {@link proto.GomokuResignReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuResignReq
         * @static
         * @param {proto.IGomokuResignReq} message GomokuResignReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuResignReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuResignReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuResignReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuResignReq} GomokuResignReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuResignReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuResignReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuResignReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuResignReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuResignReq} GomokuResignReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuResignReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuResignReq message.
         * @function verify
         * @memberof proto.GomokuResignReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuResignReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a GomokuResignReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuResignReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuResignReq} GomokuResignReq
         */
        GomokuResignReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuResignReq)
                return d;
            return new $root.proto.GomokuResignReq();
        };

        /**
         * Creates a plain object from a GomokuResignReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuResignReq
         * @static
         * @param {proto.GomokuResignReq} m GomokuResignReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuResignReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this GomokuResignReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuResignReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuResignReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuResignReq
         * @function getTypeUrl
         * @memberof proto.GomokuResignReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuResignReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuResignReq";
        };

        return GomokuResignReq;
    })();

    proto.GomokuResignResp = (function() {

        /**
         * Properties of a GomokuResignResp.
         * @memberof proto
         * @interface IGomokuResignResp
         * @property {proto.ErrorCode|null} [code] GomokuResignResp code
         */

        /**
         * Constructs a new GomokuResignResp.
         * @memberof proto
         * @classdesc Represents a GomokuResignResp.
         * @implements IGomokuResignResp
         * @constructor
         * @param {proto.IGomokuResignResp=} [p] Properties to set
         */
        function GomokuResignResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuResignResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuResignResp
         * @instance
         */
        GomokuResignResp.prototype.code = 0;

        /**
         * Creates a new GomokuResignResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuResignResp
         * @static
         * @param {proto.IGomokuResignResp=} [properties] Properties to set
         * @returns {proto.GomokuResignResp} GomokuResignResp instance
         */
        GomokuResignResp.create = function create(properties) {
            return new GomokuResignResp(properties);
        };

        /**
         * Encodes the specified GomokuResignResp message. Does not implicitly {@link proto.GomokuResignResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuResignResp
         * @static
         * @param {proto.IGomokuResignResp} m GomokuResignResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuResignResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            return w;
        };

        /**
         * Encodes the specified GomokuResignResp message, length delimited. Does not implicitly {@link proto.GomokuResignResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuResignResp
         * @static
         * @param {proto.IGomokuResignResp} message GomokuResignResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuResignResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuResignResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuResignResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuResignResp} GomokuResignResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuResignResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuResignResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuResignResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuResignResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuResignResp} GomokuResignResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuResignResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuResignResp message.
         * @function verify
         * @memberof proto.GomokuResignResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuResignResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuResignResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuResignResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuResignResp} GomokuResignResp
         */
        GomokuResignResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuResignResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuResignResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuResignResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuResignResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuResignResp
         * @static
         * @param {proto.GomokuResignResp} m GomokuResignResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuResignResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            return d;
        };

        /**
         * Converts this GomokuResignResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuResignResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuResignResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuResignResp
         * @function getTypeUrl
         * @memberof proto.GomokuResignResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuResignResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuResignResp";
        };

        return GomokuResignResp;
    })();

    proto.GomokuDrawOfferReq = (function() {

        /**
         * Properties of a GomokuDrawOfferReq.
         * @memberof proto
         * @interface IGomokuDrawOfferReq
         */

        /**
         * Constructs a new GomokuDrawOfferReq.
         * @memberof proto
         * @classdesc Represents a GomokuDrawOfferReq.
         * @implements IGomokuDrawOfferReq
         * @constructor
         * @param {proto.IGomokuDrawOfferReq=} [p] Properties to set
         */
        function GomokuDrawOfferReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new GomokuDrawOfferReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {proto.IGomokuDrawOfferReq=} [properties] Properties to set
         * @returns {proto.GomokuDrawOfferReq} GomokuDrawOfferReq instance
         */
        GomokuDrawOfferReq.create = function create(properties) {
            return new GomokuDrawOfferReq(properties);
        };

        /**
         * Encodes the specified GomokuDrawOfferReq message. Does not implicitly {@link proto.GomokuDrawOfferReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {proto.IGomokuDrawOfferReq} m GomokuDrawOfferReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified GomokuDrawOfferReq message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {proto.IGomokuDrawOfferReq} message GomokuDrawOfferReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawOfferReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawOfferReq} GomokuDrawOfferReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawOfferReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawOfferReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawOfferReq} GomokuDrawOfferReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawOfferReq message.
         * @function verify
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawOfferReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a GomokuDrawOfferReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawOfferReq} GomokuDrawOfferReq
         */
        GomokuDrawOfferReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawOfferReq)
                return d;
            return new $root.proto.GomokuDrawOfferReq();
        };

        /**
         * Creates a plain object from a GomokuDrawOfferReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {proto.GomokuDrawOfferReq} m GomokuDrawOfferReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawOfferReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this GomokuDrawOfferReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawOfferReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawOfferReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawOfferReq
         * @function getTypeUrl
         * @memberof proto.GomokuDrawOfferReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawOfferReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawOfferReq";
        };

        return GomokuDrawOfferReq;
    })();

    proto.GomokuDrawOfferResp = (function() {

        /**
         * Properties of a GomokuDrawOfferResp.
         * @memberof proto
         * @interface IGomokuDrawOfferResp
         * @property {proto.ErrorCode|null} [code] GomokuDrawOfferResp code
         */

        /**
         * Constructs a new GomokuDrawOfferResp.
         * @memberof proto
         * @classdesc Represents a GomokuDrawOfferResp.
         * @implements IGomokuDrawOfferResp
         * @constructor
         * @param {proto.IGomokuDrawOfferResp=} [p] Properties to set
         */
        function GomokuDrawOfferResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuDrawOfferResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuDrawOfferResp
         * @instance
         */
        GomokuDrawOfferResp.prototype.code = 0;

        /**
         * Creates a new GomokuDrawOfferResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {proto.IGomokuDrawOfferResp=} [properties] Properties to set
         * @returns {proto.GomokuDrawOfferResp} GomokuDrawOfferResp instance
         */
        GomokuDrawOfferResp.create = function create(properties) {
            return new GomokuDrawOfferResp(properties);
        };

        /**
         * Encodes the specified GomokuDrawOfferResp message. Does not implicitly {@link proto.GomokuDrawOfferResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {proto.IGomokuDrawOfferResp} m GomokuDrawOfferResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            return w;
        };

        /**
         * Encodes the specified GomokuDrawOfferResp message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {proto.IGomokuDrawOfferResp} message GomokuDrawOfferResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawOfferResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawOfferResp} GomokuDrawOfferResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawOfferResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawOfferResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawOfferResp} GomokuDrawOfferResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawOfferResp message.
         * @function verify
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawOfferResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuDrawOfferResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawOfferResp} GomokuDrawOfferResp
         */
        GomokuDrawOfferResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawOfferResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuDrawOfferResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuDrawOfferResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuDrawOfferResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {proto.GomokuDrawOfferResp} m GomokuDrawOfferResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawOfferResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            return d;
        };

        /**
         * Converts this GomokuDrawOfferResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawOfferResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawOfferResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawOfferResp
         * @function getTypeUrl
         * @memberof proto.GomokuDrawOfferResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawOfferResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawOfferResp";
        };

        return GomokuDrawOfferResp;
    })();

    proto.GomokuDrawRespondReq = (function() {

        /**
         * Properties of a GomokuDrawRespondReq.
         * @memberof proto
         * @interface IGomokuDrawRespondReq
         * @property {boolean|null} [accept] GomokuDrawRespondReq accept
         */

        /**
         * Constructs a new GomokuDrawRespondReq.
         * @memberof proto
         * @classdesc Represents a GomokuDrawRespondReq.
         * @implements IGomokuDrawRespondReq
         * @constructor
         * @param {proto.IGomokuDrawRespondReq=} [p] Properties to set
         */
        function GomokuDrawRespondReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuDrawRespondReq accept.
         * @member {boolean} accept
         * @memberof proto.GomokuDrawRespondReq
         * @instance
         */
        GomokuDrawRespondReq.prototype.accept = false;

        /**
         * Creates a new GomokuDrawRespondReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {proto.IGomokuDrawRespondReq=} [properties] Properties to set
         * @returns {proto.GomokuDrawRespondReq} GomokuDrawRespondReq instance
         */
        GomokuDrawRespondReq.create = function create(properties) {
            return new GomokuDrawRespondReq(properties);
        };

        /**
         * Encodes the specified GomokuDrawRespondReq message. Does not implicitly {@link proto.GomokuDrawRespondReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {proto.IGomokuDrawRespondReq} m GomokuDrawRespondReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawRespondReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.accept != null && Object.hasOwnProperty.call(m, "accept"))
                w.uint32(8).bool(m.accept);
            return w;
        };

        /**
         * Encodes the specified GomokuDrawRespondReq message, length delimited. Does not implicitly {@link proto.GomokuDrawRespondReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {proto.IGomokuDrawRespondReq} message GomokuDrawRespondReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawRespondReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawRespondReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawRespondReq} GomokuDrawRespondReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawRespondReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawRespondReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.accept = r.bool();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawRespondReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawRespondReq} GomokuDrawRespondReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawRespondReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawRespondReq message.
         * @function verify
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawRespondReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.accept != null && Object.hasOwnProperty.call(m, "accept")) {
                if (typeof m.accept !== "boolean")
                    return "accept: boolean expected";
            }
            return null;
        };

        /**
         * Creates a GomokuDrawRespondReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawRespondReq} GomokuDrawRespondReq
         */
        GomokuDrawRespondReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawRespondReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuDrawRespondReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuDrawRespondReq();
            if (d.accept != null) {
                m.accept = Boolean(d.accept);
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuDrawRespondReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {proto.GomokuDrawRespondReq} m GomokuDrawRespondReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawRespondReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.accept = false;
            }
            if (m.accept != null && Object.hasOwnProperty.call(m, "accept")) {
                d.accept = m.accept;
            }
            return d;
        };

        /**
         * Converts this GomokuDrawRespondReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawRespondReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawRespondReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawRespondReq
         * @function getTypeUrl
         * @memberof proto.GomokuDrawRespondReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawRespondReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawRespondReq";
        };

        return GomokuDrawRespondReq;
    })();

    proto.GomokuDrawRespondResp = (function() {

        /**
         * Properties of a GomokuDrawRespondResp.
         * @memberof proto
         * @interface IGomokuDrawRespondResp
         * @property {proto.ErrorCode|null} [code] GomokuDrawRespondResp code
         */

        /**
         * Constructs a new GomokuDrawRespondResp.
         * @memberof proto
         * @classdesc Represents a GomokuDrawRespondResp.
         * @implements IGomokuDrawRespondResp
         * @constructor
         * @param {proto.IGomokuDrawRespondResp=} [p] Properties to set
         */
        function GomokuDrawRespondResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuDrawRespondResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuDrawRespondResp
         * @instance
         */
        GomokuDrawRespondResp.prototype.code = 0;

        /**
         * Creates a new GomokuDrawRespondResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {proto.IGomokuDrawRespondResp=} [properties] Properties to set
         * @returns {proto.GomokuDrawRespondResp} GomokuDrawRespondResp instance
         */
        GomokuDrawRespondResp.create = function create(properties) {
            return new GomokuDrawRespondResp(properties);
        };

        /**
         * Encodes the specified GomokuDrawRespondResp message. Does not implicitly {@link proto.GomokuDrawRespondResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {proto.IGomokuDrawRespondResp} m GomokuDrawRespondResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawRespondResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            return w;
        };

        /**
         * Encodes the specified GomokuDrawRespondResp message, length delimited. Does not implicitly {@link proto.GomokuDrawRespondResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {proto.IGomokuDrawRespondResp} message GomokuDrawRespondResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawRespondResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawRespondResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawRespondResp} GomokuDrawRespondResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawRespondResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawRespondResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawRespondResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawRespondResp} GomokuDrawRespondResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawRespondResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawRespondResp message.
         * @function verify
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawRespondResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuDrawRespondResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawRespondResp} GomokuDrawRespondResp
         */
        GomokuDrawRespondResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawRespondResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuDrawRespondResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuDrawRespondResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuDrawRespondResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {proto.GomokuDrawRespondResp} m GomokuDrawRespondResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawRespondResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            return d;
        };

        /**
         * Converts this GomokuDrawRespondResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawRespondResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawRespondResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawRespondResp
         * @function getTypeUrl
         * @memberof proto.GomokuDrawRespondResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawRespondResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawRespondResp";
        };

        return GomokuDrawRespondResp;
    })();

    proto.GomokuReplayListReq = (function() {

        /**
         * Properties of a GomokuReplayListReq.
         * @memberof proto
         * @interface IGomokuReplayListReq
         */

        /**
         * Constructs a new GomokuReplayListReq.
         * @memberof proto
         * @classdesc Represents a GomokuReplayListReq.
         * @implements IGomokuReplayListReq
         * @constructor
         * @param {proto.IGomokuReplayListReq=} [p] Properties to set
         */
        function GomokuReplayListReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new GomokuReplayListReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {proto.IGomokuReplayListReq=} [properties] Properties to set
         * @returns {proto.GomokuReplayListReq} GomokuReplayListReq instance
         */
        GomokuReplayListReq.create = function create(properties) {
            return new GomokuReplayListReq(properties);
        };

        /**
         * Encodes the specified GomokuReplayListReq message. Does not implicitly {@link proto.GomokuReplayListReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {proto.IGomokuReplayListReq} m GomokuReplayListReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayListReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified GomokuReplayListReq message, length delimited. Does not implicitly {@link proto.GomokuReplayListReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {proto.IGomokuReplayListReq} message GomokuReplayListReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayListReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplayListReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplayListReq} GomokuReplayListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayListReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplayListReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplayListReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplayListReq} GomokuReplayListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayListReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplayListReq message.
         * @function verify
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplayListReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a GomokuReplayListReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplayListReq} GomokuReplayListReq
         */
        GomokuReplayListReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplayListReq)
                return d;
            return new $root.proto.GomokuReplayListReq();
        };

        /**
         * Creates a plain object from a GomokuReplayListReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {proto.GomokuReplayListReq} m GomokuReplayListReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplayListReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this GomokuReplayListReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplayListReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplayListReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplayListReq
         * @function getTypeUrl
         * @memberof proto.GomokuReplayListReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplayListReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplayListReq";
        };

        return GomokuReplayListReq;
    })();

    proto.GomokuReplayListResp = (function() {

        /**
         * Properties of a GomokuReplayListResp.
         * @memberof proto
         * @interface IGomokuReplayListResp
         * @property {proto.ErrorCode|null} [code] GomokuReplayListResp code
         * @property {Array.<proto.IGomokuReplaySummary>|null} [games] GomokuReplayListResp games
         */

        /**
         * Constructs a new GomokuReplayListResp.
         * @memberof proto
         * @classdesc Represents a GomokuReplayListResp.
         * @implements IGomokuReplayListResp
         * @constructor
         * @param {proto.IGomokuReplayListResp=} [p] Properties to set
         */
        function GomokuReplayListResp(p) {
            this.games = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplayListResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuReplayListResp
         * @instance
         */
        GomokuReplayListResp.prototype.code = 0;

        /**
         * GomokuReplayListResp games.
         * @member {Array.<proto.IGomokuReplaySummary>} games
         * @memberof proto.GomokuReplayListResp
         * @instance
         */
        GomokuReplayListResp.prototype.games = $util.emptyArray;

        /**
         * Creates a new GomokuReplayListResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {proto.IGomokuReplayListResp=} [properties] Properties to set
         * @returns {proto.GomokuReplayListResp} GomokuReplayListResp instance
         */
        GomokuReplayListResp.create = function create(properties) {
            return new GomokuReplayListResp(properties);
        };

        /**
         * Encodes the specified GomokuReplayListResp message. Does not implicitly {@link proto.GomokuReplayListResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {proto.IGomokuReplayListResp} m GomokuReplayListResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayListResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.games != null && m.games.length) {
                for (var i = 0; i < m.games.length; ++i)
                    $root.proto.GomokuReplaySummary.encode(m.games[i], w.uint32(18).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified GomokuReplayListResp message, length delimited. Does not implicitly {@link proto.GomokuReplayListResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {proto.IGomokuReplayListResp} message GomokuReplayListResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayListResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplayListResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplayListResp} GomokuReplayListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayListResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplayListResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        if (!(m.games && m.games.length))
                            m.games = [];
                        m.games.push($root.proto.GomokuReplaySummary.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplayListResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplayListResp} GomokuReplayListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayListResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplayListResp message.
         * @function verify
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplayListResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.games != null && Object.hasOwnProperty.call(m, "games")) {
                if (!Array.isArray(m.games))
                    return "games: array expected";
                for (var i = 0; i < m.games.length; ++i) {
                    {
                        var e = $root.proto.GomokuReplaySummary.verify(m.games[i], n + 1);
                        if (e)
                            return "games." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a GomokuReplayListResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplayListResp} GomokuReplayListResp
         */
        GomokuReplayListResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplayListResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplayListResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplayListResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.games) {
                if (!Array.isArray(d.games))
                    throw TypeError(".proto.GomokuReplayListResp.games: array expected");
                m.games = [];
                for (var i = 0; i < d.games.length; ++i) {
                    if (!$util.isObject(d.games[i]))
                        throw TypeError(".proto.GomokuReplayListResp.games: object expected");
                    m.games[i] = $root.proto.GomokuReplaySummary.fromObject(d.games[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplayListResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {proto.GomokuReplayListResp} m GomokuReplayListResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplayListResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.games = [];
            }
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.games && m.games.length) {
                d.games = [];
                for (var j = 0; j < m.games.length; ++j) {
                    d.games[j] = $root.proto.GomokuReplaySummary.toObject(m.games[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this GomokuReplayListResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplayListResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplayListResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplayListResp
         * @function getTypeUrl
         * @memberof proto.GomokuReplayListResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplayListResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplayListResp";
        };

        return GomokuReplayListResp;
    })();

    proto.GomokuReplayPlayReq = (function() {

        /**
         * Properties of a GomokuReplayPlayReq.
         * @memberof proto
         * @interface IGomokuReplayPlayReq
         * @property {number|Long|null} [replayId] GomokuReplayPlayReq replayId
         */

        /**
         * Constructs a new GomokuReplayPlayReq.
         * @memberof proto
         * @classdesc Represents a GomokuReplayPlayReq.
         * @implements IGomokuReplayPlayReq
         * @constructor
         * @param {proto.IGomokuReplayPlayReq=} [p] Properties to set
         */
        function GomokuReplayPlayReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplayPlayReq replayId.
         * @member {number|Long} replayId
         * @memberof proto.GomokuReplayPlayReq
         * @instance
         */
        GomokuReplayPlayReq.prototype.replayId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new GomokuReplayPlayReq instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {proto.IGomokuReplayPlayReq=} [properties] Properties to set
         * @returns {proto.GomokuReplayPlayReq} GomokuReplayPlayReq instance
         */
        GomokuReplayPlayReq.create = function create(properties) {
            return new GomokuReplayPlayReq(properties);
        };

        /**
         * Encodes the specified GomokuReplayPlayReq message. Does not implicitly {@link proto.GomokuReplayPlayReq.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {proto.IGomokuReplayPlayReq} m GomokuReplayPlayReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayPlayReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId"))
                w.uint32(8).int64(m.replayId);
            return w;
        };

        /**
         * Encodes the specified GomokuReplayPlayReq message, length delimited. Does not implicitly {@link proto.GomokuReplayPlayReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {proto.IGomokuReplayPlayReq} message GomokuReplayPlayReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayPlayReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplayPlayReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplayPlayReq} GomokuReplayPlayReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayPlayReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplayPlayReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.replayId = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplayPlayReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplayPlayReq} GomokuReplayPlayReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayPlayReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplayPlayReq message.
         * @function verify
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplayPlayReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (!$util.isInteger(m.replayId) && !(m.replayId && $util.isInteger(m.replayId.low) && $util.isInteger(m.replayId.high)))
                    return "replayId: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a GomokuReplayPlayReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplayPlayReq} GomokuReplayPlayReq
         */
        GomokuReplayPlayReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplayPlayReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplayPlayReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplayPlayReq();
            if (d.replayId != null) {
                if ($util.Long)
                    m.replayId = $util.Long.fromValue(d.replayId, false);
                else if (typeof d.replayId === "string")
                    m.replayId = parseInt(d.replayId, 10);
                else if (typeof d.replayId === "number")
                    m.replayId = d.replayId;
                else if (typeof d.replayId === "object")
                    m.replayId = new $util.LongBits(d.replayId.low >>> 0, d.replayId.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplayPlayReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {proto.GomokuReplayPlayReq} m GomokuReplayPlayReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplayPlayReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.replayId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.replayId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.replayId = typeof m.replayId === "number" ? BigInt(m.replayId) : $util.Long.fromBits(m.replayId.low >>> 0, m.replayId.high >>> 0, false).toBigInt();
                else if (typeof m.replayId === "number")
                    d.replayId = o.longs === String ? String(m.replayId) : m.replayId;
                else
                    d.replayId = o.longs === String ? $util.Long.prototype.toString.call(m.replayId) : o.longs === Number ? new $util.LongBits(m.replayId.low >>> 0, m.replayId.high >>> 0).toNumber() : m.replayId;
            }
            return d;
        };

        /**
         * Converts this GomokuReplayPlayReq to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplayPlayReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplayPlayReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplayPlayReq
         * @function getTypeUrl
         * @memberof proto.GomokuReplayPlayReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplayPlayReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplayPlayReq";
        };

        return GomokuReplayPlayReq;
    })();

    proto.GomokuReplayPlayResp = (function() {

        /**
         * Properties of a GomokuReplayPlayResp.
         * @memberof proto
         * @interface IGomokuReplayPlayResp
         * @property {proto.ErrorCode|null} [code] GomokuReplayPlayResp code
         * @property {number|Long|null} [replayId] GomokuReplayPlayResp replayId
         * @property {Array.<proto.IGomokuReplayAction>|null} [actions] GomokuReplayPlayResp actions
         */

        /**
         * Constructs a new GomokuReplayPlayResp.
         * @memberof proto
         * @classdesc Represents a GomokuReplayPlayResp.
         * @implements IGomokuReplayPlayResp
         * @constructor
         * @param {proto.IGomokuReplayPlayResp=} [p] Properties to set
         */
        function GomokuReplayPlayResp(p) {
            this.actions = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplayPlayResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.GomokuReplayPlayResp
         * @instance
         */
        GomokuReplayPlayResp.prototype.code = 0;

        /**
         * GomokuReplayPlayResp replayId.
         * @member {number|Long} replayId
         * @memberof proto.GomokuReplayPlayResp
         * @instance
         */
        GomokuReplayPlayResp.prototype.replayId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuReplayPlayResp actions.
         * @member {Array.<proto.IGomokuReplayAction>} actions
         * @memberof proto.GomokuReplayPlayResp
         * @instance
         */
        GomokuReplayPlayResp.prototype.actions = $util.emptyArray;

        /**
         * Creates a new GomokuReplayPlayResp instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {proto.IGomokuReplayPlayResp=} [properties] Properties to set
         * @returns {proto.GomokuReplayPlayResp} GomokuReplayPlayResp instance
         */
        GomokuReplayPlayResp.create = function create(properties) {
            return new GomokuReplayPlayResp(properties);
        };

        /**
         * Encodes the specified GomokuReplayPlayResp message. Does not implicitly {@link proto.GomokuReplayPlayResp.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {proto.IGomokuReplayPlayResp} m GomokuReplayPlayResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayPlayResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId"))
                w.uint32(16).int64(m.replayId);
            if (m.actions != null && m.actions.length) {
                for (var i = 0; i < m.actions.length; ++i)
                    $root.proto.GomokuReplayAction.encode(m.actions[i], w.uint32(26).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified GomokuReplayPlayResp message, length delimited. Does not implicitly {@link proto.GomokuReplayPlayResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {proto.IGomokuReplayPlayResp} message GomokuReplayPlayResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayPlayResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplayPlayResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplayPlayResp} GomokuReplayPlayResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayPlayResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplayPlayResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.replayId = r.int64();
                        break;
                    }
                case 3: {
                        if (!(m.actions && m.actions.length))
                            m.actions = [];
                        m.actions.push($root.proto.GomokuReplayAction.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplayPlayResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplayPlayResp} GomokuReplayPlayResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayPlayResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplayPlayResp message.
         * @function verify
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplayPlayResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (!$util.isInteger(m.replayId) && !(m.replayId && $util.isInteger(m.replayId.low) && $util.isInteger(m.replayId.high)))
                    return "replayId: integer|Long expected";
            }
            if (m.actions != null && Object.hasOwnProperty.call(m, "actions")) {
                if (!Array.isArray(m.actions))
                    return "actions: array expected";
                for (var i = 0; i < m.actions.length; ++i) {
                    {
                        var e = $root.proto.GomokuReplayAction.verify(m.actions[i], n + 1);
                        if (e)
                            return "actions." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a GomokuReplayPlayResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplayPlayResp} GomokuReplayPlayResp
         */
        GomokuReplayPlayResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplayPlayResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplayPlayResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplayPlayResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.replayId != null) {
                if ($util.Long)
                    m.replayId = $util.Long.fromValue(d.replayId, false);
                else if (typeof d.replayId === "string")
                    m.replayId = parseInt(d.replayId, 10);
                else if (typeof d.replayId === "number")
                    m.replayId = d.replayId;
                else if (typeof d.replayId === "object")
                    m.replayId = new $util.LongBits(d.replayId.low >>> 0, d.replayId.high >>> 0).toNumber();
            }
            if (d.actions) {
                if (!Array.isArray(d.actions))
                    throw TypeError(".proto.GomokuReplayPlayResp.actions: array expected");
                m.actions = [];
                for (var i = 0; i < d.actions.length; ++i) {
                    if (!$util.isObject(d.actions[i]))
                        throw TypeError(".proto.GomokuReplayPlayResp.actions: object expected");
                    m.actions[i] = $root.proto.GomokuReplayAction.fromObject(d.actions[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplayPlayResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {proto.GomokuReplayPlayResp} m GomokuReplayPlayResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplayPlayResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.actions = [];
            }
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.replayId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.replayId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.replayId = typeof m.replayId === "number" ? BigInt(m.replayId) : $util.Long.fromBits(m.replayId.low >>> 0, m.replayId.high >>> 0, false).toBigInt();
                else if (typeof m.replayId === "number")
                    d.replayId = o.longs === String ? String(m.replayId) : m.replayId;
                else
                    d.replayId = o.longs === String ? $util.Long.prototype.toString.call(m.replayId) : o.longs === Number ? new $util.LongBits(m.replayId.low >>> 0, m.replayId.high >>> 0).toNumber() : m.replayId;
            }
            if (m.actions && m.actions.length) {
                d.actions = [];
                for (var j = 0; j < m.actions.length; ++j) {
                    d.actions[j] = $root.proto.GomokuReplayAction.toObject(m.actions[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this GomokuReplayPlayResp to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplayPlayResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplayPlayResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplayPlayResp
         * @function getTypeUrl
         * @memberof proto.GomokuReplayPlayResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplayPlayResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplayPlayResp";
        };

        return GomokuReplayPlayResp;
    })();

    proto.GomokuMatchSuccessPush = (function() {

        /**
         * Properties of a GomokuMatchSuccessPush.
         * @memberof proto
         * @interface IGomokuMatchSuccessPush
         * @property {number|Long|null} [roomId] GomokuMatchSuccessPush roomId
         * @property {number|Long|null} [opponentId] GomokuMatchSuccessPush opponentId
         * @property {string|null} [opponentName] GomokuMatchSuccessPush opponentName
         * @property {number|null} [myColor] GomokuMatchSuccessPush myColor
         */

        /**
         * Constructs a new GomokuMatchSuccessPush.
         * @memberof proto
         * @classdesc Represents a GomokuMatchSuccessPush.
         * @implements IGomokuMatchSuccessPush
         * @constructor
         * @param {proto.IGomokuMatchSuccessPush=} [p] Properties to set
         */
        function GomokuMatchSuccessPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMatchSuccessPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuMatchSuccessPush
         * @instance
         */
        GomokuMatchSuccessPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuMatchSuccessPush opponentId.
         * @member {number|Long} opponentId
         * @memberof proto.GomokuMatchSuccessPush
         * @instance
         */
        GomokuMatchSuccessPush.prototype.opponentId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuMatchSuccessPush opponentName.
         * @member {string} opponentName
         * @memberof proto.GomokuMatchSuccessPush
         * @instance
         */
        GomokuMatchSuccessPush.prototype.opponentName = "";

        /**
         * GomokuMatchSuccessPush myColor.
         * @member {number} myColor
         * @memberof proto.GomokuMatchSuccessPush
         * @instance
         */
        GomokuMatchSuccessPush.prototype.myColor = 0;

        /**
         * Creates a new GomokuMatchSuccessPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {proto.IGomokuMatchSuccessPush=} [properties] Properties to set
         * @returns {proto.GomokuMatchSuccessPush} GomokuMatchSuccessPush instance
         */
        GomokuMatchSuccessPush.create = function create(properties) {
            return new GomokuMatchSuccessPush(properties);
        };

        /**
         * Encodes the specified GomokuMatchSuccessPush message. Does not implicitly {@link proto.GomokuMatchSuccessPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {proto.IGomokuMatchSuccessPush} m GomokuMatchSuccessPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchSuccessPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.opponentId != null && Object.hasOwnProperty.call(m, "opponentId"))
                w.uint32(16).int64(m.opponentId);
            if (m.opponentName != null && Object.hasOwnProperty.call(m, "opponentName"))
                w.uint32(26).string(m.opponentName);
            if (m.myColor != null && Object.hasOwnProperty.call(m, "myColor"))
                w.uint32(32).int32(m.myColor);
            return w;
        };

        /**
         * Encodes the specified GomokuMatchSuccessPush message, length delimited. Does not implicitly {@link proto.GomokuMatchSuccessPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {proto.IGomokuMatchSuccessPush} message GomokuMatchSuccessPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMatchSuccessPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMatchSuccessPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMatchSuccessPush} GomokuMatchSuccessPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchSuccessPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMatchSuccessPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.opponentId = r.int64();
                        break;
                    }
                case 3: {
                        m.opponentName = r.string();
                        break;
                    }
                case 4: {
                        m.myColor = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMatchSuccessPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMatchSuccessPush} GomokuMatchSuccessPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMatchSuccessPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMatchSuccessPush message.
         * @function verify
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMatchSuccessPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.opponentId != null && Object.hasOwnProperty.call(m, "opponentId")) {
                if (!$util.isInteger(m.opponentId) && !(m.opponentId && $util.isInteger(m.opponentId.low) && $util.isInteger(m.opponentId.high)))
                    return "opponentId: integer|Long expected";
            }
            if (m.opponentName != null && Object.hasOwnProperty.call(m, "opponentName")) {
                if (!$util.isString(m.opponentName))
                    return "opponentName: string expected";
            }
            if (m.myColor != null && Object.hasOwnProperty.call(m, "myColor")) {
                if (!$util.isInteger(m.myColor))
                    return "myColor: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuMatchSuccessPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMatchSuccessPush} GomokuMatchSuccessPush
         */
        GomokuMatchSuccessPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMatchSuccessPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMatchSuccessPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMatchSuccessPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.opponentId != null) {
                if ($util.Long)
                    m.opponentId = $util.Long.fromValue(d.opponentId, false);
                else if (typeof d.opponentId === "string")
                    m.opponentId = parseInt(d.opponentId, 10);
                else if (typeof d.opponentId === "number")
                    m.opponentId = d.opponentId;
                else if (typeof d.opponentId === "object")
                    m.opponentId = new $util.LongBits(d.opponentId.low >>> 0, d.opponentId.high >>> 0).toNumber();
            }
            if (d.opponentName != null) {
                m.opponentName = String(d.opponentName);
            }
            if (d.myColor != null) {
                m.myColor = d.myColor | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMatchSuccessPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {proto.GomokuMatchSuccessPush} m GomokuMatchSuccessPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMatchSuccessPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.opponentId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.opponentId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.opponentName = "";
                d.myColor = 0;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.opponentId != null && Object.hasOwnProperty.call(m, "opponentId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.opponentId = typeof m.opponentId === "number" ? BigInt(m.opponentId) : $util.Long.fromBits(m.opponentId.low >>> 0, m.opponentId.high >>> 0, false).toBigInt();
                else if (typeof m.opponentId === "number")
                    d.opponentId = o.longs === String ? String(m.opponentId) : m.opponentId;
                else
                    d.opponentId = o.longs === String ? $util.Long.prototype.toString.call(m.opponentId) : o.longs === Number ? new $util.LongBits(m.opponentId.low >>> 0, m.opponentId.high >>> 0).toNumber() : m.opponentId;
            }
            if (m.opponentName != null && Object.hasOwnProperty.call(m, "opponentName")) {
                d.opponentName = m.opponentName;
            }
            if (m.myColor != null && Object.hasOwnProperty.call(m, "myColor")) {
                d.myColor = m.myColor;
            }
            return d;
        };

        /**
         * Converts this GomokuMatchSuccessPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuMatchSuccessPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMatchSuccessPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMatchSuccessPush
         * @function getTypeUrl
         * @memberof proto.GomokuMatchSuccessPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMatchSuccessPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMatchSuccessPush";
        };

        return GomokuMatchSuccessPush;
    })();

    proto.GomokuRoomSnapshotPush = (function() {

        /**
         * Properties of a GomokuRoomSnapshotPush.
         * @memberof proto
         * @interface IGomokuRoomSnapshotPush
         * @property {number|Long|null} [roomId] GomokuRoomSnapshotPush roomId
         * @property {Array.<proto.IGomokuRoomPlayerInfo>|null} [players] GomokuRoomSnapshotPush players
         * @property {Array.<number>|null} [board] GomokuRoomSnapshotPush board
         * @property {proto.GomokuPieceColor|null} [currentTurn] GomokuRoomSnapshotPush currentTurn
         * @property {proto.IGomokuMoveRecord|null} [lastMove] GomokuRoomSnapshotPush lastMove
         * @property {number|null} [totalSteps] GomokuRoomSnapshotPush totalSteps
         * @property {boolean|null} [finished] GomokuRoomSnapshotPush finished
         * @property {number|Long|null} [pendingDrawOfferBy] GomokuRoomSnapshotPush pendingDrawOfferBy
         * @property {Array.<proto.IChatMessage>|null} [recentChats] GomokuRoomSnapshotPush recentChats
         */

        /**
         * Constructs a new GomokuRoomSnapshotPush.
         * @memberof proto
         * @classdesc Represents a GomokuRoomSnapshotPush.
         * @implements IGomokuRoomSnapshotPush
         * @constructor
         * @param {proto.IGomokuRoomSnapshotPush=} [p] Properties to set
         */
        function GomokuRoomSnapshotPush(p) {
            this.players = [];
            this.board = [];
            this.recentChats = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuRoomSnapshotPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuRoomSnapshotPush players.
         * @member {Array.<proto.IGomokuRoomPlayerInfo>} players
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.players = $util.emptyArray;

        /**
         * GomokuRoomSnapshotPush board.
         * @member {Array.<number>} board
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.board = $util.emptyArray;

        /**
         * GomokuRoomSnapshotPush currentTurn.
         * @member {proto.GomokuPieceColor} currentTurn
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.currentTurn = 0;

        /**
         * GomokuRoomSnapshotPush lastMove.
         * @member {proto.IGomokuMoveRecord|null|undefined} lastMove
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.lastMove = null;

        /**
         * GomokuRoomSnapshotPush totalSteps.
         * @member {number} totalSteps
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.totalSteps = 0;

        /**
         * GomokuRoomSnapshotPush finished.
         * @member {boolean} finished
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.finished = false;

        /**
         * GomokuRoomSnapshotPush pendingDrawOfferBy.
         * @member {number|Long} pendingDrawOfferBy
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.pendingDrawOfferBy = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuRoomSnapshotPush recentChats.
         * @member {Array.<proto.IChatMessage>} recentChats
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         */
        GomokuRoomSnapshotPush.prototype.recentChats = $util.emptyArray;

        /**
         * Creates a new GomokuRoomSnapshotPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {proto.IGomokuRoomSnapshotPush=} [properties] Properties to set
         * @returns {proto.GomokuRoomSnapshotPush} GomokuRoomSnapshotPush instance
         */
        GomokuRoomSnapshotPush.create = function create(properties) {
            return new GomokuRoomSnapshotPush(properties);
        };

        /**
         * Encodes the specified GomokuRoomSnapshotPush message. Does not implicitly {@link proto.GomokuRoomSnapshotPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {proto.IGomokuRoomSnapshotPush} m GomokuRoomSnapshotPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuRoomSnapshotPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.players != null && m.players.length) {
                for (var i = 0; i < m.players.length; ++i)
                    $root.proto.GomokuRoomPlayerInfo.encode(m.players[i], w.uint32(18).fork(), q + 1).ldelim();
            }
            if (m.board != null && m.board.length) {
                w.uint32(26).fork();
                for (var i = 0; i < m.board.length; ++i)
                    w.int32(m.board[i]);
                w.ldelim();
            }
            if (m.currentTurn != null && Object.hasOwnProperty.call(m, "currentTurn"))
                w.uint32(32).int32(m.currentTurn);
            if (m.lastMove != null && Object.hasOwnProperty.call(m, "lastMove"))
                $root.proto.GomokuMoveRecord.encode(m.lastMove, w.uint32(42).fork(), q + 1).ldelim();
            if (m.totalSteps != null && Object.hasOwnProperty.call(m, "totalSteps"))
                w.uint32(48).int32(m.totalSteps);
            if (m.finished != null && Object.hasOwnProperty.call(m, "finished"))
                w.uint32(56).bool(m.finished);
            if (m.pendingDrawOfferBy != null && Object.hasOwnProperty.call(m, "pendingDrawOfferBy"))
                w.uint32(64).int64(m.pendingDrawOfferBy);
            if (m.recentChats != null && m.recentChats.length) {
                for (var i = 0; i < m.recentChats.length; ++i)
                    $root.proto.ChatMessage.encode(m.recentChats[i], w.uint32(74).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified GomokuRoomSnapshotPush message, length delimited. Does not implicitly {@link proto.GomokuRoomSnapshotPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {proto.IGomokuRoomSnapshotPush} message GomokuRoomSnapshotPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuRoomSnapshotPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuRoomSnapshotPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuRoomSnapshotPush} GomokuRoomSnapshotPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuRoomSnapshotPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuRoomSnapshotPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        if (!(m.players && m.players.length))
                            m.players = [];
                        m.players.push($root.proto.GomokuRoomPlayerInfo.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                case 3: {
                        if (!(m.board && m.board.length))
                            m.board = [];
                        if ((t & 7) === 2) {
                            var c2 = r.uint32() + r.pos;
                            if (c2 > r.len)
                                throw RangeError("index out of range");
                            r.len = c2;
                            while (r.pos < c2)
                                m.board.push(r.int32());
                            if (r.pos !== c2)
                                throw RangeError("index out of range");
                            r.len = c;
                        } else
                            m.board.push(r.int32());
                        break;
                    }
                case 4: {
                        m.currentTurn = r.int32();
                        break;
                    }
                case 5: {
                        m.lastMove = $root.proto.GomokuMoveRecord.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 6: {
                        m.totalSteps = r.int32();
                        break;
                    }
                case 7: {
                        m.finished = r.bool();
                        break;
                    }
                case 8: {
                        m.pendingDrawOfferBy = r.int64();
                        break;
                    }
                case 9: {
                        if (!(m.recentChats && m.recentChats.length))
                            m.recentChats = [];
                        m.recentChats.push($root.proto.ChatMessage.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuRoomSnapshotPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuRoomSnapshotPush} GomokuRoomSnapshotPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuRoomSnapshotPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuRoomSnapshotPush message.
         * @function verify
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuRoomSnapshotPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.players != null && Object.hasOwnProperty.call(m, "players")) {
                if (!Array.isArray(m.players))
                    return "players: array expected";
                for (var i = 0; i < m.players.length; ++i) {
                    {
                        var e = $root.proto.GomokuRoomPlayerInfo.verify(m.players[i], n + 1);
                        if (e)
                            return "players." + e;
                    }
                }
            }
            if (m.board != null && Object.hasOwnProperty.call(m, "board")) {
                if (!Array.isArray(m.board))
                    return "board: array expected";
                for (var i = 0; i < m.board.length; ++i) {
                    if (!$util.isInteger(m.board[i]))
                        return "board: integer[] expected";
                }
            }
            if (m.currentTurn != null && Object.hasOwnProperty.call(m, "currentTurn")) {
                switch (m.currentTurn) {
                default:
                    return "currentTurn: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.lastMove != null && Object.hasOwnProperty.call(m, "lastMove")) {
                {
                    var e = $root.proto.GomokuMoveRecord.verify(m.lastMove, n + 1);
                    if (e)
                        return "lastMove." + e;
                }
            }
            if (m.totalSteps != null && Object.hasOwnProperty.call(m, "totalSteps")) {
                if (!$util.isInteger(m.totalSteps))
                    return "totalSteps: integer expected";
            }
            if (m.finished != null && Object.hasOwnProperty.call(m, "finished")) {
                if (typeof m.finished !== "boolean")
                    return "finished: boolean expected";
            }
            if (m.pendingDrawOfferBy != null && Object.hasOwnProperty.call(m, "pendingDrawOfferBy")) {
                if (!$util.isInteger(m.pendingDrawOfferBy) && !(m.pendingDrawOfferBy && $util.isInteger(m.pendingDrawOfferBy.low) && $util.isInteger(m.pendingDrawOfferBy.high)))
                    return "pendingDrawOfferBy: integer|Long expected";
            }
            if (m.recentChats != null && Object.hasOwnProperty.call(m, "recentChats")) {
                if (!Array.isArray(m.recentChats))
                    return "recentChats: array expected";
                for (var i = 0; i < m.recentChats.length; ++i) {
                    {
                        var e = $root.proto.ChatMessage.verify(m.recentChats[i], n + 1);
                        if (e)
                            return "recentChats." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a GomokuRoomSnapshotPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuRoomSnapshotPush} GomokuRoomSnapshotPush
         */
        GomokuRoomSnapshotPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuRoomSnapshotPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuRoomSnapshotPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuRoomSnapshotPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.players) {
                if (!Array.isArray(d.players))
                    throw TypeError(".proto.GomokuRoomSnapshotPush.players: array expected");
                m.players = [];
                for (var i = 0; i < d.players.length; ++i) {
                    if (!$util.isObject(d.players[i]))
                        throw TypeError(".proto.GomokuRoomSnapshotPush.players: object expected");
                    m.players[i] = $root.proto.GomokuRoomPlayerInfo.fromObject(d.players[i], n + 1);
                }
            }
            if (d.board) {
                if (!Array.isArray(d.board))
                    throw TypeError(".proto.GomokuRoomSnapshotPush.board: array expected");
                m.board = [];
                for (var i = 0; i < d.board.length; ++i) {
                    m.board[i] = d.board[i] | 0;
                }
            }
            switch (d.currentTurn) {
            default:
                if (typeof d.currentTurn === "number") {
                    m.currentTurn = d.currentTurn;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.currentTurn = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.currentTurn = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.currentTurn = 2;
                break;
            }
            if (d.lastMove != null) {
                if (!$util.isObject(d.lastMove))
                    throw TypeError(".proto.GomokuRoomSnapshotPush.lastMove: object expected");
                m.lastMove = $root.proto.GomokuMoveRecord.fromObject(d.lastMove, n + 1);
            }
            if (d.totalSteps != null) {
                m.totalSteps = d.totalSteps | 0;
            }
            if (d.finished != null) {
                m.finished = Boolean(d.finished);
            }
            if (d.pendingDrawOfferBy != null) {
                if ($util.Long)
                    m.pendingDrawOfferBy = $util.Long.fromValue(d.pendingDrawOfferBy, false);
                else if (typeof d.pendingDrawOfferBy === "string")
                    m.pendingDrawOfferBy = parseInt(d.pendingDrawOfferBy, 10);
                else if (typeof d.pendingDrawOfferBy === "number")
                    m.pendingDrawOfferBy = d.pendingDrawOfferBy;
                else if (typeof d.pendingDrawOfferBy === "object")
                    m.pendingDrawOfferBy = new $util.LongBits(d.pendingDrawOfferBy.low >>> 0, d.pendingDrawOfferBy.high >>> 0).toNumber();
            }
            if (d.recentChats) {
                if (!Array.isArray(d.recentChats))
                    throw TypeError(".proto.GomokuRoomSnapshotPush.recentChats: array expected");
                m.recentChats = [];
                for (var i = 0; i < d.recentChats.length; ++i) {
                    if (!$util.isObject(d.recentChats[i]))
                        throw TypeError(".proto.GomokuRoomSnapshotPush.recentChats: object expected");
                    m.recentChats[i] = $root.proto.ChatMessage.fromObject(d.recentChats[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuRoomSnapshotPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {proto.GomokuRoomSnapshotPush} m GomokuRoomSnapshotPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuRoomSnapshotPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.players = [];
                d.board = [];
                d.recentChats = [];
            }
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.currentTurn = o.enums === String ? "GomokuPieceNone" : 0;
                d.lastMove = null;
                d.totalSteps = 0;
                d.finished = false;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.pendingDrawOfferBy = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.pendingDrawOfferBy = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.players && m.players.length) {
                d.players = [];
                for (var j = 0; j < m.players.length; ++j) {
                    d.players[j] = $root.proto.GomokuRoomPlayerInfo.toObject(m.players[j], o, q + 1);
                }
            }
            if (m.board && m.board.length) {
                d.board = [];
                for (var j = 0; j < m.board.length; ++j) {
                    d.board[j] = m.board[j];
                }
            }
            if (m.currentTurn != null && Object.hasOwnProperty.call(m, "currentTurn")) {
                d.currentTurn = o.enums === String ? $root.proto.GomokuPieceColor[m.currentTurn] === undefined ? m.currentTurn : $root.proto.GomokuPieceColor[m.currentTurn] : m.currentTurn;
            }
            if (m.lastMove != null && Object.hasOwnProperty.call(m, "lastMove")) {
                d.lastMove = $root.proto.GomokuMoveRecord.toObject(m.lastMove, o, q + 1);
            }
            if (m.totalSteps != null && Object.hasOwnProperty.call(m, "totalSteps")) {
                d.totalSteps = m.totalSteps;
            }
            if (m.finished != null && Object.hasOwnProperty.call(m, "finished")) {
                d.finished = m.finished;
            }
            if (m.pendingDrawOfferBy != null && Object.hasOwnProperty.call(m, "pendingDrawOfferBy")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.pendingDrawOfferBy = typeof m.pendingDrawOfferBy === "number" ? BigInt(m.pendingDrawOfferBy) : $util.Long.fromBits(m.pendingDrawOfferBy.low >>> 0, m.pendingDrawOfferBy.high >>> 0, false).toBigInt();
                else if (typeof m.pendingDrawOfferBy === "number")
                    d.pendingDrawOfferBy = o.longs === String ? String(m.pendingDrawOfferBy) : m.pendingDrawOfferBy;
                else
                    d.pendingDrawOfferBy = o.longs === String ? $util.Long.prototype.toString.call(m.pendingDrawOfferBy) : o.longs === Number ? new $util.LongBits(m.pendingDrawOfferBy.low >>> 0, m.pendingDrawOfferBy.high >>> 0).toNumber() : m.pendingDrawOfferBy;
            }
            if (m.recentChats && m.recentChats.length) {
                d.recentChats = [];
                for (var j = 0; j < m.recentChats.length; ++j) {
                    d.recentChats[j] = $root.proto.ChatMessage.toObject(m.recentChats[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this GomokuRoomSnapshotPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuRoomSnapshotPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuRoomSnapshotPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuRoomSnapshotPush
         * @function getTypeUrl
         * @memberof proto.GomokuRoomSnapshotPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuRoomSnapshotPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuRoomSnapshotPush";
        };

        return GomokuRoomSnapshotPush;
    })();

    proto.GomokuMovePush = (function() {

        /**
         * Properties of a GomokuMovePush.
         * @memberof proto
         * @interface IGomokuMovePush
         * @property {number|Long|null} [roomId] GomokuMovePush roomId
         * @property {proto.IGomokuMoveRecord|null} [move] GomokuMovePush move
         * @property {proto.GomokuPieceColor|null} [nextTurn] GomokuMovePush nextTurn
         */

        /**
         * Constructs a new GomokuMovePush.
         * @memberof proto
         * @classdesc Represents a GomokuMovePush.
         * @implements IGomokuMovePush
         * @constructor
         * @param {proto.IGomokuMovePush=} [p] Properties to set
         */
        function GomokuMovePush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMovePush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuMovePush
         * @instance
         */
        GomokuMovePush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuMovePush move.
         * @member {proto.IGomokuMoveRecord|null|undefined} move
         * @memberof proto.GomokuMovePush
         * @instance
         */
        GomokuMovePush.prototype.move = null;

        /**
         * GomokuMovePush nextTurn.
         * @member {proto.GomokuPieceColor} nextTurn
         * @memberof proto.GomokuMovePush
         * @instance
         */
        GomokuMovePush.prototype.nextTurn = 0;

        /**
         * Creates a new GomokuMovePush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMovePush
         * @static
         * @param {proto.IGomokuMovePush=} [properties] Properties to set
         * @returns {proto.GomokuMovePush} GomokuMovePush instance
         */
        GomokuMovePush.create = function create(properties) {
            return new GomokuMovePush(properties);
        };

        /**
         * Encodes the specified GomokuMovePush message. Does not implicitly {@link proto.GomokuMovePush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMovePush
         * @static
         * @param {proto.IGomokuMovePush} m GomokuMovePush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMovePush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.move != null && Object.hasOwnProperty.call(m, "move"))
                $root.proto.GomokuMoveRecord.encode(m.move, w.uint32(18).fork(), q + 1).ldelim();
            if (m.nextTurn != null && Object.hasOwnProperty.call(m, "nextTurn"))
                w.uint32(24).int32(m.nextTurn);
            return w;
        };

        /**
         * Encodes the specified GomokuMovePush message, length delimited. Does not implicitly {@link proto.GomokuMovePush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMovePush
         * @static
         * @param {proto.IGomokuMovePush} message GomokuMovePush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMovePush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMovePush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMovePush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMovePush} GomokuMovePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMovePush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMovePush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.move = $root.proto.GomokuMoveRecord.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 3: {
                        m.nextTurn = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMovePush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMovePush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMovePush} GomokuMovePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMovePush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMovePush message.
         * @function verify
         * @memberof proto.GomokuMovePush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMovePush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.move != null && Object.hasOwnProperty.call(m, "move")) {
                {
                    var e = $root.proto.GomokuMoveRecord.verify(m.move, n + 1);
                    if (e)
                        return "move." + e;
                }
            }
            if (m.nextTurn != null && Object.hasOwnProperty.call(m, "nextTurn")) {
                switch (m.nextTurn) {
                default:
                    return "nextTurn: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuMovePush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMovePush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMovePush} GomokuMovePush
         */
        GomokuMovePush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMovePush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMovePush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMovePush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.move != null) {
                if (!$util.isObject(d.move))
                    throw TypeError(".proto.GomokuMovePush.move: object expected");
                m.move = $root.proto.GomokuMoveRecord.fromObject(d.move, n + 1);
            }
            switch (d.nextTurn) {
            default:
                if (typeof d.nextTurn === "number") {
                    m.nextTurn = d.nextTurn;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.nextTurn = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.nextTurn = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.nextTurn = 2;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMovePush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMovePush
         * @static
         * @param {proto.GomokuMovePush} m GomokuMovePush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMovePush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.move = null;
                d.nextTurn = o.enums === String ? "GomokuPieceNone" : 0;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.move != null && Object.hasOwnProperty.call(m, "move")) {
                d.move = $root.proto.GomokuMoveRecord.toObject(m.move, o, q + 1);
            }
            if (m.nextTurn != null && Object.hasOwnProperty.call(m, "nextTurn")) {
                d.nextTurn = o.enums === String ? $root.proto.GomokuPieceColor[m.nextTurn] === undefined ? m.nextTurn : $root.proto.GomokuPieceColor[m.nextTurn] : m.nextTurn;
            }
            return d;
        };

        /**
         * Converts this GomokuMovePush to JSON.
         * @function toJSON
         * @memberof proto.GomokuMovePush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMovePush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMovePush
         * @function getTypeUrl
         * @memberof proto.GomokuMovePush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMovePush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMovePush";
        };

        return GomokuMovePush;
    })();

    proto.GomokuDrawOfferPush = (function() {

        /**
         * Properties of a GomokuDrawOfferPush.
         * @memberof proto
         * @interface IGomokuDrawOfferPush
         * @property {number|Long|null} [roomId] GomokuDrawOfferPush roomId
         * @property {number|Long|null} [fromPlayerId] GomokuDrawOfferPush fromPlayerId
         * @property {string|null} [fromNickname] GomokuDrawOfferPush fromNickname
         */

        /**
         * Constructs a new GomokuDrawOfferPush.
         * @memberof proto
         * @classdesc Represents a GomokuDrawOfferPush.
         * @implements IGomokuDrawOfferPush
         * @constructor
         * @param {proto.IGomokuDrawOfferPush=} [p] Properties to set
         */
        function GomokuDrawOfferPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuDrawOfferPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuDrawOfferPush
         * @instance
         */
        GomokuDrawOfferPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuDrawOfferPush fromPlayerId.
         * @member {number|Long} fromPlayerId
         * @memberof proto.GomokuDrawOfferPush
         * @instance
         */
        GomokuDrawOfferPush.prototype.fromPlayerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuDrawOfferPush fromNickname.
         * @member {string} fromNickname
         * @memberof proto.GomokuDrawOfferPush
         * @instance
         */
        GomokuDrawOfferPush.prototype.fromNickname = "";

        /**
         * Creates a new GomokuDrawOfferPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {proto.IGomokuDrawOfferPush=} [properties] Properties to set
         * @returns {proto.GomokuDrawOfferPush} GomokuDrawOfferPush instance
         */
        GomokuDrawOfferPush.create = function create(properties) {
            return new GomokuDrawOfferPush(properties);
        };

        /**
         * Encodes the specified GomokuDrawOfferPush message. Does not implicitly {@link proto.GomokuDrawOfferPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {proto.IGomokuDrawOfferPush} m GomokuDrawOfferPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.fromPlayerId != null && Object.hasOwnProperty.call(m, "fromPlayerId"))
                w.uint32(16).int64(m.fromPlayerId);
            if (m.fromNickname != null && Object.hasOwnProperty.call(m, "fromNickname"))
                w.uint32(26).string(m.fromNickname);
            return w;
        };

        /**
         * Encodes the specified GomokuDrawOfferPush message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {proto.IGomokuDrawOfferPush} message GomokuDrawOfferPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawOfferPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawOfferPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawOfferPush} GomokuDrawOfferPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawOfferPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.fromPlayerId = r.int64();
                        break;
                    }
                case 3: {
                        m.fromNickname = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawOfferPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawOfferPush} GomokuDrawOfferPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawOfferPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawOfferPush message.
         * @function verify
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawOfferPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.fromPlayerId != null && Object.hasOwnProperty.call(m, "fromPlayerId")) {
                if (!$util.isInteger(m.fromPlayerId) && !(m.fromPlayerId && $util.isInteger(m.fromPlayerId.low) && $util.isInteger(m.fromPlayerId.high)))
                    return "fromPlayerId: integer|Long expected";
            }
            if (m.fromNickname != null && Object.hasOwnProperty.call(m, "fromNickname")) {
                if (!$util.isString(m.fromNickname))
                    return "fromNickname: string expected";
            }
            return null;
        };

        /**
         * Creates a GomokuDrawOfferPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawOfferPush} GomokuDrawOfferPush
         */
        GomokuDrawOfferPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawOfferPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuDrawOfferPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuDrawOfferPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.fromPlayerId != null) {
                if ($util.Long)
                    m.fromPlayerId = $util.Long.fromValue(d.fromPlayerId, false);
                else if (typeof d.fromPlayerId === "string")
                    m.fromPlayerId = parseInt(d.fromPlayerId, 10);
                else if (typeof d.fromPlayerId === "number")
                    m.fromPlayerId = d.fromPlayerId;
                else if (typeof d.fromPlayerId === "object")
                    m.fromPlayerId = new $util.LongBits(d.fromPlayerId.low >>> 0, d.fromPlayerId.high >>> 0).toNumber();
            }
            if (d.fromNickname != null) {
                m.fromNickname = String(d.fromNickname);
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuDrawOfferPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {proto.GomokuDrawOfferPush} m GomokuDrawOfferPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawOfferPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.fromPlayerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.fromPlayerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.fromNickname = "";
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.fromPlayerId != null && Object.hasOwnProperty.call(m, "fromPlayerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.fromPlayerId = typeof m.fromPlayerId === "number" ? BigInt(m.fromPlayerId) : $util.Long.fromBits(m.fromPlayerId.low >>> 0, m.fromPlayerId.high >>> 0, false).toBigInt();
                else if (typeof m.fromPlayerId === "number")
                    d.fromPlayerId = o.longs === String ? String(m.fromPlayerId) : m.fromPlayerId;
                else
                    d.fromPlayerId = o.longs === String ? $util.Long.prototype.toString.call(m.fromPlayerId) : o.longs === Number ? new $util.LongBits(m.fromPlayerId.low >>> 0, m.fromPlayerId.high >>> 0).toNumber() : m.fromPlayerId;
            }
            if (m.fromNickname != null && Object.hasOwnProperty.call(m, "fromNickname")) {
                d.fromNickname = m.fromNickname;
            }
            return d;
        };

        /**
         * Converts this GomokuDrawOfferPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawOfferPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawOfferPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawOfferPush
         * @function getTypeUrl
         * @memberof proto.GomokuDrawOfferPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawOfferPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawOfferPush";
        };

        return GomokuDrawOfferPush;
    })();

    proto.GomokuDrawResultPush = (function() {

        /**
         * Properties of a GomokuDrawResultPush.
         * @memberof proto
         * @interface IGomokuDrawResultPush
         * @property {number|Long|null} [roomId] GomokuDrawResultPush roomId
         * @property {boolean|null} [accepted] GomokuDrawResultPush accepted
         * @property {number|Long|null} [responderId] GomokuDrawResultPush responderId
         */

        /**
         * Constructs a new GomokuDrawResultPush.
         * @memberof proto
         * @classdesc Represents a GomokuDrawResultPush.
         * @implements IGomokuDrawResultPush
         * @constructor
         * @param {proto.IGomokuDrawResultPush=} [p] Properties to set
         */
        function GomokuDrawResultPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuDrawResultPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuDrawResultPush
         * @instance
         */
        GomokuDrawResultPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuDrawResultPush accepted.
         * @member {boolean} accepted
         * @memberof proto.GomokuDrawResultPush
         * @instance
         */
        GomokuDrawResultPush.prototype.accepted = false;

        /**
         * GomokuDrawResultPush responderId.
         * @member {number|Long} responderId
         * @memberof proto.GomokuDrawResultPush
         * @instance
         */
        GomokuDrawResultPush.prototype.responderId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new GomokuDrawResultPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {proto.IGomokuDrawResultPush=} [properties] Properties to set
         * @returns {proto.GomokuDrawResultPush} GomokuDrawResultPush instance
         */
        GomokuDrawResultPush.create = function create(properties) {
            return new GomokuDrawResultPush(properties);
        };

        /**
         * Encodes the specified GomokuDrawResultPush message. Does not implicitly {@link proto.GomokuDrawResultPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {proto.IGomokuDrawResultPush} m GomokuDrawResultPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawResultPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.accepted != null && Object.hasOwnProperty.call(m, "accepted"))
                w.uint32(16).bool(m.accepted);
            if (m.responderId != null && Object.hasOwnProperty.call(m, "responderId"))
                w.uint32(24).int64(m.responderId);
            return w;
        };

        /**
         * Encodes the specified GomokuDrawResultPush message, length delimited. Does not implicitly {@link proto.GomokuDrawResultPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {proto.IGomokuDrawResultPush} message GomokuDrawResultPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuDrawResultPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuDrawResultPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuDrawResultPush} GomokuDrawResultPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawResultPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuDrawResultPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.accepted = r.bool();
                        break;
                    }
                case 3: {
                        m.responderId = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuDrawResultPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuDrawResultPush} GomokuDrawResultPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuDrawResultPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuDrawResultPush message.
         * @function verify
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuDrawResultPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.accepted != null && Object.hasOwnProperty.call(m, "accepted")) {
                if (typeof m.accepted !== "boolean")
                    return "accepted: boolean expected";
            }
            if (m.responderId != null && Object.hasOwnProperty.call(m, "responderId")) {
                if (!$util.isInteger(m.responderId) && !(m.responderId && $util.isInteger(m.responderId.low) && $util.isInteger(m.responderId.high)))
                    return "responderId: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a GomokuDrawResultPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuDrawResultPush} GomokuDrawResultPush
         */
        GomokuDrawResultPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuDrawResultPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuDrawResultPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuDrawResultPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.accepted != null) {
                m.accepted = Boolean(d.accepted);
            }
            if (d.responderId != null) {
                if ($util.Long)
                    m.responderId = $util.Long.fromValue(d.responderId, false);
                else if (typeof d.responderId === "string")
                    m.responderId = parseInt(d.responderId, 10);
                else if (typeof d.responderId === "number")
                    m.responderId = d.responderId;
                else if (typeof d.responderId === "object")
                    m.responderId = new $util.LongBits(d.responderId.low >>> 0, d.responderId.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuDrawResultPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {proto.GomokuDrawResultPush} m GomokuDrawResultPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuDrawResultPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.accepted = false;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.responderId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.responderId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.accepted != null && Object.hasOwnProperty.call(m, "accepted")) {
                d.accepted = m.accepted;
            }
            if (m.responderId != null && Object.hasOwnProperty.call(m, "responderId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.responderId = typeof m.responderId === "number" ? BigInt(m.responderId) : $util.Long.fromBits(m.responderId.low >>> 0, m.responderId.high >>> 0, false).toBigInt();
                else if (typeof m.responderId === "number")
                    d.responderId = o.longs === String ? String(m.responderId) : m.responderId;
                else
                    d.responderId = o.longs === String ? $util.Long.prototype.toString.call(m.responderId) : o.longs === Number ? new $util.LongBits(m.responderId.low >>> 0, m.responderId.high >>> 0).toNumber() : m.responderId;
            }
            return d;
        };

        /**
         * Converts this GomokuDrawResultPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuDrawResultPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuDrawResultPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuDrawResultPush
         * @function getTypeUrl
         * @memberof proto.GomokuDrawResultPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuDrawResultPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuDrawResultPush";
        };

        return GomokuDrawResultPush;
    })();

    proto.GomokuGameOverPush = (function() {

        /**
         * Properties of a GomokuGameOverPush.
         * @memberof proto
         * @interface IGomokuGameOverPush
         * @property {number|Long|null} [roomId] GomokuGameOverPush roomId
         * @property {proto.GomokuPieceColor|null} [winnerColor] GomokuGameOverPush winnerColor
         * @property {number|Long|null} [winnerPlayerId] GomokuGameOverPush winnerPlayerId
         * @property {proto.GomokuGameOverReason|null} [reason] GomokuGameOverPush reason
         * @property {Array.<proto.IGomokuSettleDetail>|null} [details] GomokuGameOverPush details
         */

        /**
         * Constructs a new GomokuGameOverPush.
         * @memberof proto
         * @classdesc Represents a GomokuGameOverPush.
         * @implements IGomokuGameOverPush
         * @constructor
         * @param {proto.IGomokuGameOverPush=} [p] Properties to set
         */
        function GomokuGameOverPush(p) {
            this.details = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuGameOverPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuGameOverPush
         * @instance
         */
        GomokuGameOverPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuGameOverPush winnerColor.
         * @member {proto.GomokuPieceColor} winnerColor
         * @memberof proto.GomokuGameOverPush
         * @instance
         */
        GomokuGameOverPush.prototype.winnerColor = 0;

        /**
         * GomokuGameOverPush winnerPlayerId.
         * @member {number|Long} winnerPlayerId
         * @memberof proto.GomokuGameOverPush
         * @instance
         */
        GomokuGameOverPush.prototype.winnerPlayerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuGameOverPush reason.
         * @member {proto.GomokuGameOverReason} reason
         * @memberof proto.GomokuGameOverPush
         * @instance
         */
        GomokuGameOverPush.prototype.reason = 0;

        /**
         * GomokuGameOverPush details.
         * @member {Array.<proto.IGomokuSettleDetail>} details
         * @memberof proto.GomokuGameOverPush
         * @instance
         */
        GomokuGameOverPush.prototype.details = $util.emptyArray;

        /**
         * Creates a new GomokuGameOverPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {proto.IGomokuGameOverPush=} [properties] Properties to set
         * @returns {proto.GomokuGameOverPush} GomokuGameOverPush instance
         */
        GomokuGameOverPush.create = function create(properties) {
            return new GomokuGameOverPush(properties);
        };

        /**
         * Encodes the specified GomokuGameOverPush message. Does not implicitly {@link proto.GomokuGameOverPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {proto.IGomokuGameOverPush} m GomokuGameOverPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuGameOverPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.winnerColor != null && Object.hasOwnProperty.call(m, "winnerColor"))
                w.uint32(16).int32(m.winnerColor);
            if (m.winnerPlayerId != null && Object.hasOwnProperty.call(m, "winnerPlayerId"))
                w.uint32(24).int64(m.winnerPlayerId);
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason"))
                w.uint32(32).int32(m.reason);
            if (m.details != null && m.details.length) {
                for (var i = 0; i < m.details.length; ++i)
                    $root.proto.GomokuSettleDetail.encode(m.details[i], w.uint32(42).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified GomokuGameOverPush message, length delimited. Does not implicitly {@link proto.GomokuGameOverPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {proto.IGomokuGameOverPush} message GomokuGameOverPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuGameOverPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuGameOverPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuGameOverPush} GomokuGameOverPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuGameOverPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuGameOverPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.winnerColor = r.int32();
                        break;
                    }
                case 3: {
                        m.winnerPlayerId = r.int64();
                        break;
                    }
                case 4: {
                        m.reason = r.int32();
                        break;
                    }
                case 5: {
                        if (!(m.details && m.details.length))
                            m.details = [];
                        m.details.push($root.proto.GomokuSettleDetail.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuGameOverPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuGameOverPush} GomokuGameOverPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuGameOverPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuGameOverPush message.
         * @function verify
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuGameOverPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.winnerColor != null && Object.hasOwnProperty.call(m, "winnerColor")) {
                switch (m.winnerColor) {
                default:
                    return "winnerColor: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.winnerPlayerId != null && Object.hasOwnProperty.call(m, "winnerPlayerId")) {
                if (!$util.isInteger(m.winnerPlayerId) && !(m.winnerPlayerId && $util.isInteger(m.winnerPlayerId.low) && $util.isInteger(m.winnerPlayerId.high)))
                    return "winnerPlayerId: integer|Long expected";
            }
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                switch (m.reason) {
                default:
                    return "reason: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                    break;
                }
            }
            if (m.details != null && Object.hasOwnProperty.call(m, "details")) {
                if (!Array.isArray(m.details))
                    return "details: array expected";
                for (var i = 0; i < m.details.length; ++i) {
                    {
                        var e = $root.proto.GomokuSettleDetail.verify(m.details[i], n + 1);
                        if (e)
                            return "details." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a GomokuGameOverPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuGameOverPush} GomokuGameOverPush
         */
        GomokuGameOverPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuGameOverPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuGameOverPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuGameOverPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            switch (d.winnerColor) {
            default:
                if (typeof d.winnerColor === "number") {
                    m.winnerColor = d.winnerColor;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.winnerColor = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.winnerColor = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.winnerColor = 2;
                break;
            }
            if (d.winnerPlayerId != null) {
                if ($util.Long)
                    m.winnerPlayerId = $util.Long.fromValue(d.winnerPlayerId, false);
                else if (typeof d.winnerPlayerId === "string")
                    m.winnerPlayerId = parseInt(d.winnerPlayerId, 10);
                else if (typeof d.winnerPlayerId === "number")
                    m.winnerPlayerId = d.winnerPlayerId;
                else if (typeof d.winnerPlayerId === "object")
                    m.winnerPlayerId = new $util.LongBits(d.winnerPlayerId.low >>> 0, d.winnerPlayerId.high >>> 0).toNumber();
            }
            switch (d.reason) {
            default:
                if (typeof d.reason === "number") {
                    m.reason = d.reason;
                    break;
                }
                break;
            case "GomokuGameOverNone":
            case 0:
                m.reason = 0;
                break;
            case "GomokuGameOverFiveInRow":
            case 1:
                m.reason = 1;
                break;
            case "GomokuGameOverResign":
            case 2:
                m.reason = 2;
                break;
            case "GomokuGameOverDrawAgree":
            case 3:
                m.reason = 3;
                break;
            case "GomokuGameOverBoardFull":
            case 4:
                m.reason = 4;
                break;
            }
            if (d.details) {
                if (!Array.isArray(d.details))
                    throw TypeError(".proto.GomokuGameOverPush.details: array expected");
                m.details = [];
                for (var i = 0; i < d.details.length; ++i) {
                    if (!$util.isObject(d.details[i]))
                        throw TypeError(".proto.GomokuGameOverPush.details: object expected");
                    m.details[i] = $root.proto.GomokuSettleDetail.fromObject(d.details[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuGameOverPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {proto.GomokuGameOverPush} m GomokuGameOverPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuGameOverPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.details = [];
            }
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.winnerColor = o.enums === String ? "GomokuPieceNone" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.winnerPlayerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.winnerPlayerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.reason = o.enums === String ? "GomokuGameOverNone" : 0;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.winnerColor != null && Object.hasOwnProperty.call(m, "winnerColor")) {
                d.winnerColor = o.enums === String ? $root.proto.GomokuPieceColor[m.winnerColor] === undefined ? m.winnerColor : $root.proto.GomokuPieceColor[m.winnerColor] : m.winnerColor;
            }
            if (m.winnerPlayerId != null && Object.hasOwnProperty.call(m, "winnerPlayerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.winnerPlayerId = typeof m.winnerPlayerId === "number" ? BigInt(m.winnerPlayerId) : $util.Long.fromBits(m.winnerPlayerId.low >>> 0, m.winnerPlayerId.high >>> 0, false).toBigInt();
                else if (typeof m.winnerPlayerId === "number")
                    d.winnerPlayerId = o.longs === String ? String(m.winnerPlayerId) : m.winnerPlayerId;
                else
                    d.winnerPlayerId = o.longs === String ? $util.Long.prototype.toString.call(m.winnerPlayerId) : o.longs === Number ? new $util.LongBits(m.winnerPlayerId.low >>> 0, m.winnerPlayerId.high >>> 0).toNumber() : m.winnerPlayerId;
            }
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                d.reason = o.enums === String ? $root.proto.GomokuGameOverReason[m.reason] === undefined ? m.reason : $root.proto.GomokuGameOverReason[m.reason] : m.reason;
            }
            if (m.details && m.details.length) {
                d.details = [];
                for (var j = 0; j < m.details.length; ++j) {
                    d.details[j] = $root.proto.GomokuSettleDetail.toObject(m.details[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this GomokuGameOverPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuGameOverPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuGameOverPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuGameOverPush
         * @function getTypeUrl
         * @memberof proto.GomokuGameOverPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuGameOverPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuGameOverPush";
        };

        return GomokuGameOverPush;
    })();

    proto.GomokuPlayerStatusPush = (function() {

        /**
         * Properties of a GomokuPlayerStatusPush.
         * @memberof proto
         * @interface IGomokuPlayerStatusPush
         * @property {number|Long|null} [roomId] GomokuPlayerStatusPush roomId
         * @property {number|Long|null} [playerId] GomokuPlayerStatusPush playerId
         * @property {boolean|null} [online] GomokuPlayerStatusPush online
         */

        /**
         * Constructs a new GomokuPlayerStatusPush.
         * @memberof proto
         * @classdesc Represents a GomokuPlayerStatusPush.
         * @implements IGomokuPlayerStatusPush
         * @constructor
         * @param {proto.IGomokuPlayerStatusPush=} [p] Properties to set
         */
        function GomokuPlayerStatusPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuPlayerStatusPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.GomokuPlayerStatusPush
         * @instance
         */
        GomokuPlayerStatusPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuPlayerStatusPush playerId.
         * @member {number|Long} playerId
         * @memberof proto.GomokuPlayerStatusPush
         * @instance
         */
        GomokuPlayerStatusPush.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuPlayerStatusPush online.
         * @member {boolean} online
         * @memberof proto.GomokuPlayerStatusPush
         * @instance
         */
        GomokuPlayerStatusPush.prototype.online = false;

        /**
         * Creates a new GomokuPlayerStatusPush instance using the specified properties.
         * @function create
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {proto.IGomokuPlayerStatusPush=} [properties] Properties to set
         * @returns {proto.GomokuPlayerStatusPush} GomokuPlayerStatusPush instance
         */
        GomokuPlayerStatusPush.create = function create(properties) {
            return new GomokuPlayerStatusPush(properties);
        };

        /**
         * Encodes the specified GomokuPlayerStatusPush message. Does not implicitly {@link proto.GomokuPlayerStatusPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {proto.IGomokuPlayerStatusPush} m GomokuPlayerStatusPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuPlayerStatusPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(8).int64(m.roomId);
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(16).int64(m.playerId);
            if (m.online != null && Object.hasOwnProperty.call(m, "online"))
                w.uint32(24).bool(m.online);
            return w;
        };

        /**
         * Encodes the specified GomokuPlayerStatusPush message, length delimited. Does not implicitly {@link proto.GomokuPlayerStatusPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {proto.IGomokuPlayerStatusPush} message GomokuPlayerStatusPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuPlayerStatusPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuPlayerStatusPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuPlayerStatusPush} GomokuPlayerStatusPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuPlayerStatusPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuPlayerStatusPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.roomId = r.int64();
                        break;
                    }
                case 2: {
                        m.playerId = r.int64();
                        break;
                    }
                case 3: {
                        m.online = r.bool();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuPlayerStatusPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuPlayerStatusPush} GomokuPlayerStatusPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuPlayerStatusPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuPlayerStatusPush message.
         * @function verify
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuPlayerStatusPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                if (typeof m.online !== "boolean")
                    return "online: boolean expected";
            }
            return null;
        };

        /**
         * Creates a GomokuPlayerStatusPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuPlayerStatusPush} GomokuPlayerStatusPush
         */
        GomokuPlayerStatusPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuPlayerStatusPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuPlayerStatusPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuPlayerStatusPush();
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.online != null) {
                m.online = Boolean(d.online);
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuPlayerStatusPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {proto.GomokuPlayerStatusPush} m GomokuPlayerStatusPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuPlayerStatusPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.online = false;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                d.online = m.online;
            }
            return d;
        };

        /**
         * Converts this GomokuPlayerStatusPush to JSON.
         * @function toJSON
         * @memberof proto.GomokuPlayerStatusPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuPlayerStatusPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuPlayerStatusPush
         * @function getTypeUrl
         * @memberof proto.GomokuPlayerStatusPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuPlayerStatusPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuPlayerStatusPush";
        };

        return GomokuPlayerStatusPush;
    })();

    /**
     * GomokuPieceColor enum.
     * @name proto.GomokuPieceColor
     * @enum {number}
     * @property {number} GomokuPieceNone=0 GomokuPieceNone value
     * @property {number} GomokuPieceBlack=1 GomokuPieceBlack value
     * @property {number} GomokuPieceWhite=2 GomokuPieceWhite value
     */
    proto.GomokuPieceColor = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "GomokuPieceNone"] = 0;
        values[valuesById[1] = "GomokuPieceBlack"] = 1;
        values[valuesById[2] = "GomokuPieceWhite"] = 2;
        return values;
    })();

    /**
     * GomokuGameOverReason enum.
     * @name proto.GomokuGameOverReason
     * @enum {number}
     * @property {number} GomokuGameOverNone=0 GomokuGameOverNone value
     * @property {number} GomokuGameOverFiveInRow=1 GomokuGameOverFiveInRow value
     * @property {number} GomokuGameOverResign=2 GomokuGameOverResign value
     * @property {number} GomokuGameOverDrawAgree=3 GomokuGameOverDrawAgree value
     * @property {number} GomokuGameOverBoardFull=4 GomokuGameOverBoardFull value
     */
    proto.GomokuGameOverReason = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "GomokuGameOverNone"] = 0;
        values[valuesById[1] = "GomokuGameOverFiveInRow"] = 1;
        values[valuesById[2] = "GomokuGameOverResign"] = 2;
        values[valuesById[3] = "GomokuGameOverDrawAgree"] = 3;
        values[valuesById[4] = "GomokuGameOverBoardFull"] = 4;
        return values;
    })();

    proto.GomokuRoomPlayerInfo = (function() {

        /**
         * Properties of a GomokuRoomPlayerInfo.
         * @memberof proto
         * @interface IGomokuRoomPlayerInfo
         * @property {proto.IPlayerBrief|null} [brief] GomokuRoomPlayerInfo brief
         * @property {proto.GomokuPieceColor|null} [color] GomokuRoomPlayerInfo color
         * @property {boolean|null} [online] GomokuRoomPlayerInfo online
         */

        /**
         * Constructs a new GomokuRoomPlayerInfo.
         * @memberof proto
         * @classdesc Represents a GomokuRoomPlayerInfo.
         * @implements IGomokuRoomPlayerInfo
         * @constructor
         * @param {proto.IGomokuRoomPlayerInfo=} [p] Properties to set
         */
        function GomokuRoomPlayerInfo(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuRoomPlayerInfo brief.
         * @member {proto.IPlayerBrief|null|undefined} brief
         * @memberof proto.GomokuRoomPlayerInfo
         * @instance
         */
        GomokuRoomPlayerInfo.prototype.brief = null;

        /**
         * GomokuRoomPlayerInfo color.
         * @member {proto.GomokuPieceColor} color
         * @memberof proto.GomokuRoomPlayerInfo
         * @instance
         */
        GomokuRoomPlayerInfo.prototype.color = 0;

        /**
         * GomokuRoomPlayerInfo online.
         * @member {boolean} online
         * @memberof proto.GomokuRoomPlayerInfo
         * @instance
         */
        GomokuRoomPlayerInfo.prototype.online = false;

        /**
         * Creates a new GomokuRoomPlayerInfo instance using the specified properties.
         * @function create
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {proto.IGomokuRoomPlayerInfo=} [properties] Properties to set
         * @returns {proto.GomokuRoomPlayerInfo} GomokuRoomPlayerInfo instance
         */
        GomokuRoomPlayerInfo.create = function create(properties) {
            return new GomokuRoomPlayerInfo(properties);
        };

        /**
         * Encodes the specified GomokuRoomPlayerInfo message. Does not implicitly {@link proto.GomokuRoomPlayerInfo.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {proto.IGomokuRoomPlayerInfo} m GomokuRoomPlayerInfo message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuRoomPlayerInfo.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.brief != null && Object.hasOwnProperty.call(m, "brief"))
                $root.proto.PlayerBrief.encode(m.brief, w.uint32(10).fork(), q + 1).ldelim();
            if (m.color != null && Object.hasOwnProperty.call(m, "color"))
                w.uint32(16).int32(m.color);
            if (m.online != null && Object.hasOwnProperty.call(m, "online"))
                w.uint32(24).bool(m.online);
            return w;
        };

        /**
         * Encodes the specified GomokuRoomPlayerInfo message, length delimited. Does not implicitly {@link proto.GomokuRoomPlayerInfo.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {proto.IGomokuRoomPlayerInfo} message GomokuRoomPlayerInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuRoomPlayerInfo.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuRoomPlayerInfo message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuRoomPlayerInfo} GomokuRoomPlayerInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuRoomPlayerInfo.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuRoomPlayerInfo();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.brief = $root.proto.PlayerBrief.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 2: {
                        m.color = r.int32();
                        break;
                    }
                case 3: {
                        m.online = r.bool();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuRoomPlayerInfo message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuRoomPlayerInfo} GomokuRoomPlayerInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuRoomPlayerInfo.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuRoomPlayerInfo message.
         * @function verify
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuRoomPlayerInfo.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.brief != null && Object.hasOwnProperty.call(m, "brief")) {
                {
                    var e = $root.proto.PlayerBrief.verify(m.brief, n + 1);
                    if (e)
                        return "brief." + e;
                }
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                switch (m.color) {
                default:
                    return "color: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                if (typeof m.online !== "boolean")
                    return "online: boolean expected";
            }
            return null;
        };

        /**
         * Creates a GomokuRoomPlayerInfo message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuRoomPlayerInfo} GomokuRoomPlayerInfo
         */
        GomokuRoomPlayerInfo.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuRoomPlayerInfo)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuRoomPlayerInfo: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuRoomPlayerInfo();
            if (d.brief != null) {
                if (!$util.isObject(d.brief))
                    throw TypeError(".proto.GomokuRoomPlayerInfo.brief: object expected");
                m.brief = $root.proto.PlayerBrief.fromObject(d.brief, n + 1);
            }
            switch (d.color) {
            default:
                if (typeof d.color === "number") {
                    m.color = d.color;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.color = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.color = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.color = 2;
                break;
            }
            if (d.online != null) {
                m.online = Boolean(d.online);
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuRoomPlayerInfo message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {proto.GomokuRoomPlayerInfo} m GomokuRoomPlayerInfo
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuRoomPlayerInfo.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.brief = null;
                d.color = o.enums === String ? "GomokuPieceNone" : 0;
                d.online = false;
            }
            if (m.brief != null && Object.hasOwnProperty.call(m, "brief")) {
                d.brief = $root.proto.PlayerBrief.toObject(m.brief, o, q + 1);
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                d.color = o.enums === String ? $root.proto.GomokuPieceColor[m.color] === undefined ? m.color : $root.proto.GomokuPieceColor[m.color] : m.color;
            }
            if (m.online != null && Object.hasOwnProperty.call(m, "online")) {
                d.online = m.online;
            }
            return d;
        };

        /**
         * Converts this GomokuRoomPlayerInfo to JSON.
         * @function toJSON
         * @memberof proto.GomokuRoomPlayerInfo
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuRoomPlayerInfo.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuRoomPlayerInfo
         * @function getTypeUrl
         * @memberof proto.GomokuRoomPlayerInfo
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuRoomPlayerInfo.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuRoomPlayerInfo";
        };

        return GomokuRoomPlayerInfo;
    })();

    proto.GomokuMoveRecord = (function() {

        /**
         * Properties of a GomokuMoveRecord.
         * @memberof proto
         * @interface IGomokuMoveRecord
         * @property {number|null} [step] GomokuMoveRecord step
         * @property {number|null} [x] GomokuMoveRecord x
         * @property {number|null} [y] GomokuMoveRecord y
         * @property {proto.GomokuPieceColor|null} [color] GomokuMoveRecord color
         * @property {number|Long|null} [playerId] GomokuMoveRecord playerId
         * @property {number|Long|null} [timestamp] GomokuMoveRecord timestamp
         */

        /**
         * Constructs a new GomokuMoveRecord.
         * @memberof proto
         * @classdesc Represents a GomokuMoveRecord.
         * @implements IGomokuMoveRecord
         * @constructor
         * @param {proto.IGomokuMoveRecord=} [p] Properties to set
         */
        function GomokuMoveRecord(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuMoveRecord step.
         * @member {number} step
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.step = 0;

        /**
         * GomokuMoveRecord x.
         * @member {number} x
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.x = 0;

        /**
         * GomokuMoveRecord y.
         * @member {number} y
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.y = 0;

        /**
         * GomokuMoveRecord color.
         * @member {proto.GomokuPieceColor} color
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.color = 0;

        /**
         * GomokuMoveRecord playerId.
         * @member {number|Long} playerId
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuMoveRecord timestamp.
         * @member {number|Long} timestamp
         * @memberof proto.GomokuMoveRecord
         * @instance
         */
        GomokuMoveRecord.prototype.timestamp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new GomokuMoveRecord instance using the specified properties.
         * @function create
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {proto.IGomokuMoveRecord=} [properties] Properties to set
         * @returns {proto.GomokuMoveRecord} GomokuMoveRecord instance
         */
        GomokuMoveRecord.create = function create(properties) {
            return new GomokuMoveRecord(properties);
        };

        /**
         * Encodes the specified GomokuMoveRecord message. Does not implicitly {@link proto.GomokuMoveRecord.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {proto.IGomokuMoveRecord} m GomokuMoveRecord message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveRecord.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.step != null && Object.hasOwnProperty.call(m, "step"))
                w.uint32(8).int32(m.step);
            if (m.x != null && Object.hasOwnProperty.call(m, "x"))
                w.uint32(16).int32(m.x);
            if (m.y != null && Object.hasOwnProperty.call(m, "y"))
                w.uint32(24).int32(m.y);
            if (m.color != null && Object.hasOwnProperty.call(m, "color"))
                w.uint32(32).int32(m.color);
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(40).int64(m.playerId);
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp"))
                w.uint32(48).int64(m.timestamp);
            return w;
        };

        /**
         * Encodes the specified GomokuMoveRecord message, length delimited. Does not implicitly {@link proto.GomokuMoveRecord.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {proto.IGomokuMoveRecord} message GomokuMoveRecord message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuMoveRecord.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuMoveRecord message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuMoveRecord} GomokuMoveRecord
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveRecord.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuMoveRecord();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.step = r.int32();
                        break;
                    }
                case 2: {
                        m.x = r.int32();
                        break;
                    }
                case 3: {
                        m.y = r.int32();
                        break;
                    }
                case 4: {
                        m.color = r.int32();
                        break;
                    }
                case 5: {
                        m.playerId = r.int64();
                        break;
                    }
                case 6: {
                        m.timestamp = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuMoveRecord message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuMoveRecord} GomokuMoveRecord
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuMoveRecord.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuMoveRecord message.
         * @function verify
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuMoveRecord.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.step != null && Object.hasOwnProperty.call(m, "step")) {
                if (!$util.isInteger(m.step))
                    return "step: integer expected";
            }
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                if (!$util.isInteger(m.x))
                    return "x: integer expected";
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                if (!$util.isInteger(m.y))
                    return "y: integer expected";
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                switch (m.color) {
                default:
                    return "color: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp")) {
                if (!$util.isInteger(m.timestamp) && !(m.timestamp && $util.isInteger(m.timestamp.low) && $util.isInteger(m.timestamp.high)))
                    return "timestamp: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a GomokuMoveRecord message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuMoveRecord} GomokuMoveRecord
         */
        GomokuMoveRecord.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuMoveRecord)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuMoveRecord: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuMoveRecord();
            if (d.step != null) {
                m.step = d.step | 0;
            }
            if (d.x != null) {
                m.x = d.x | 0;
            }
            if (d.y != null) {
                m.y = d.y | 0;
            }
            switch (d.color) {
            default:
                if (typeof d.color === "number") {
                    m.color = d.color;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.color = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.color = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.color = 2;
                break;
            }
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.timestamp != null) {
                if ($util.Long)
                    m.timestamp = $util.Long.fromValue(d.timestamp, false);
                else if (typeof d.timestamp === "string")
                    m.timestamp = parseInt(d.timestamp, 10);
                else if (typeof d.timestamp === "number")
                    m.timestamp = d.timestamp;
                else if (typeof d.timestamp === "object")
                    m.timestamp = new $util.LongBits(d.timestamp.low >>> 0, d.timestamp.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuMoveRecord message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {proto.GomokuMoveRecord} m GomokuMoveRecord
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuMoveRecord.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.step = 0;
                d.x = 0;
                d.y = 0;
                d.color = o.enums === String ? "GomokuPieceNone" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.timestamp = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.timestamp = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.step != null && Object.hasOwnProperty.call(m, "step")) {
                d.step = m.step;
            }
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                d.x = m.x;
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                d.y = m.y;
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                d.color = o.enums === String ? $root.proto.GomokuPieceColor[m.color] === undefined ? m.color : $root.proto.GomokuPieceColor[m.color] : m.color;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.timestamp != null && Object.hasOwnProperty.call(m, "timestamp")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.timestamp = typeof m.timestamp === "number" ? BigInt(m.timestamp) : $util.Long.fromBits(m.timestamp.low >>> 0, m.timestamp.high >>> 0, false).toBigInt();
                else if (typeof m.timestamp === "number")
                    d.timestamp = o.longs === String ? String(m.timestamp) : m.timestamp;
                else
                    d.timestamp = o.longs === String ? $util.Long.prototype.toString.call(m.timestamp) : o.longs === Number ? new $util.LongBits(m.timestamp.low >>> 0, m.timestamp.high >>> 0).toNumber() : m.timestamp;
            }
            return d;
        };

        /**
         * Converts this GomokuMoveRecord to JSON.
         * @function toJSON
         * @memberof proto.GomokuMoveRecord
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuMoveRecord.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuMoveRecord
         * @function getTypeUrl
         * @memberof proto.GomokuMoveRecord
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuMoveRecord.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuMoveRecord";
        };

        return GomokuMoveRecord;
    })();

    proto.GomokuSettleDetail = (function() {

        /**
         * Properties of a GomokuSettleDetail.
         * @memberof proto
         * @interface IGomokuSettleDetail
         * @property {number|Long|null} [playerId] GomokuSettleDetail playerId
         * @property {string|null} [nickname] GomokuSettleDetail nickname
         * @property {proto.GomokuPieceColor|null} [color] GomokuSettleDetail color
         * @property {number|Long|null} [beansDelta] GomokuSettleDetail beansDelta
         * @property {number|Long|null} [newBeans] GomokuSettleDetail newBeans
         * @property {number|null} [scoreDelta] GomokuSettleDetail scoreDelta
         * @property {number|null} [newScore] GomokuSettleDetail newScore
         */

        /**
         * Constructs a new GomokuSettleDetail.
         * @memberof proto
         * @classdesc Represents a GomokuSettleDetail.
         * @implements IGomokuSettleDetail
         * @constructor
         * @param {proto.IGomokuSettleDetail=} [p] Properties to set
         */
        function GomokuSettleDetail(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuSettleDetail playerId.
         * @member {number|Long} playerId
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuSettleDetail nickname.
         * @member {string} nickname
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.nickname = "";

        /**
         * GomokuSettleDetail color.
         * @member {proto.GomokuPieceColor} color
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.color = 0;

        /**
         * GomokuSettleDetail beansDelta.
         * @member {number|Long} beansDelta
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.beansDelta = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuSettleDetail newBeans.
         * @member {number|Long} newBeans
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.newBeans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuSettleDetail scoreDelta.
         * @member {number} scoreDelta
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.scoreDelta = 0;

        /**
         * GomokuSettleDetail newScore.
         * @member {number} newScore
         * @memberof proto.GomokuSettleDetail
         * @instance
         */
        GomokuSettleDetail.prototype.newScore = 0;

        /**
         * Creates a new GomokuSettleDetail instance using the specified properties.
         * @function create
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {proto.IGomokuSettleDetail=} [properties] Properties to set
         * @returns {proto.GomokuSettleDetail} GomokuSettleDetail instance
         */
        GomokuSettleDetail.create = function create(properties) {
            return new GomokuSettleDetail(properties);
        };

        /**
         * Encodes the specified GomokuSettleDetail message. Does not implicitly {@link proto.GomokuSettleDetail.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {proto.IGomokuSettleDetail} m GomokuSettleDetail message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuSettleDetail.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(8).int64(m.playerId);
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname"))
                w.uint32(18).string(m.nickname);
            if (m.color != null && Object.hasOwnProperty.call(m, "color"))
                w.uint32(24).int32(m.color);
            if (m.beansDelta != null && Object.hasOwnProperty.call(m, "beansDelta"))
                w.uint32(32).int64(m.beansDelta);
            if (m.newBeans != null && Object.hasOwnProperty.call(m, "newBeans"))
                w.uint32(40).int64(m.newBeans);
            if (m.scoreDelta != null && Object.hasOwnProperty.call(m, "scoreDelta"))
                w.uint32(48).int32(m.scoreDelta);
            if (m.newScore != null && Object.hasOwnProperty.call(m, "newScore"))
                w.uint32(56).int32(m.newScore);
            return w;
        };

        /**
         * Encodes the specified GomokuSettleDetail message, length delimited. Does not implicitly {@link proto.GomokuSettleDetail.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {proto.IGomokuSettleDetail} message GomokuSettleDetail message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuSettleDetail.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuSettleDetail message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuSettleDetail} GomokuSettleDetail
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuSettleDetail.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuSettleDetail();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.playerId = r.int64();
                        break;
                    }
                case 2: {
                        m.nickname = r.string();
                        break;
                    }
                case 3: {
                        m.color = r.int32();
                        break;
                    }
                case 4: {
                        m.beansDelta = r.int64();
                        break;
                    }
                case 5: {
                        m.newBeans = r.int64();
                        break;
                    }
                case 6: {
                        m.scoreDelta = r.int32();
                        break;
                    }
                case 7: {
                        m.newScore = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuSettleDetail message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuSettleDetail} GomokuSettleDetail
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuSettleDetail.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuSettleDetail message.
         * @function verify
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuSettleDetail.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                if (!$util.isString(m.nickname))
                    return "nickname: string expected";
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                switch (m.color) {
                default:
                    return "color: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.beansDelta != null && Object.hasOwnProperty.call(m, "beansDelta")) {
                if (!$util.isInteger(m.beansDelta) && !(m.beansDelta && $util.isInteger(m.beansDelta.low) && $util.isInteger(m.beansDelta.high)))
                    return "beansDelta: integer|Long expected";
            }
            if (m.newBeans != null && Object.hasOwnProperty.call(m, "newBeans")) {
                if (!$util.isInteger(m.newBeans) && !(m.newBeans && $util.isInteger(m.newBeans.low) && $util.isInteger(m.newBeans.high)))
                    return "newBeans: integer|Long expected";
            }
            if (m.scoreDelta != null && Object.hasOwnProperty.call(m, "scoreDelta")) {
                if (!$util.isInteger(m.scoreDelta))
                    return "scoreDelta: integer expected";
            }
            if (m.newScore != null && Object.hasOwnProperty.call(m, "newScore")) {
                if (!$util.isInteger(m.newScore))
                    return "newScore: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuSettleDetail message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuSettleDetail} GomokuSettleDetail
         */
        GomokuSettleDetail.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuSettleDetail)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuSettleDetail: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuSettleDetail();
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.nickname != null) {
                m.nickname = String(d.nickname);
            }
            switch (d.color) {
            default:
                if (typeof d.color === "number") {
                    m.color = d.color;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.color = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.color = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.color = 2;
                break;
            }
            if (d.beansDelta != null) {
                if ($util.Long)
                    m.beansDelta = $util.Long.fromValue(d.beansDelta, false);
                else if (typeof d.beansDelta === "string")
                    m.beansDelta = parseInt(d.beansDelta, 10);
                else if (typeof d.beansDelta === "number")
                    m.beansDelta = d.beansDelta;
                else if (typeof d.beansDelta === "object")
                    m.beansDelta = new $util.LongBits(d.beansDelta.low >>> 0, d.beansDelta.high >>> 0).toNumber();
            }
            if (d.newBeans != null) {
                if ($util.Long)
                    m.newBeans = $util.Long.fromValue(d.newBeans, false);
                else if (typeof d.newBeans === "string")
                    m.newBeans = parseInt(d.newBeans, 10);
                else if (typeof d.newBeans === "number")
                    m.newBeans = d.newBeans;
                else if (typeof d.newBeans === "object")
                    m.newBeans = new $util.LongBits(d.newBeans.low >>> 0, d.newBeans.high >>> 0).toNumber();
            }
            if (d.scoreDelta != null) {
                m.scoreDelta = d.scoreDelta | 0;
            }
            if (d.newScore != null) {
                m.newScore = d.newScore | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuSettleDetail message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {proto.GomokuSettleDetail} m GomokuSettleDetail
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuSettleDetail.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.nickname = "";
                d.color = o.enums === String ? "GomokuPieceNone" : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.beansDelta = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.beansDelta = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.newBeans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.newBeans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.scoreDelta = 0;
                d.newScore = 0;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                d.nickname = m.nickname;
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                d.color = o.enums === String ? $root.proto.GomokuPieceColor[m.color] === undefined ? m.color : $root.proto.GomokuPieceColor[m.color] : m.color;
            }
            if (m.beansDelta != null && Object.hasOwnProperty.call(m, "beansDelta")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.beansDelta = typeof m.beansDelta === "number" ? BigInt(m.beansDelta) : $util.Long.fromBits(m.beansDelta.low >>> 0, m.beansDelta.high >>> 0, false).toBigInt();
                else if (typeof m.beansDelta === "number")
                    d.beansDelta = o.longs === String ? String(m.beansDelta) : m.beansDelta;
                else
                    d.beansDelta = o.longs === String ? $util.Long.prototype.toString.call(m.beansDelta) : o.longs === Number ? new $util.LongBits(m.beansDelta.low >>> 0, m.beansDelta.high >>> 0).toNumber() : m.beansDelta;
            }
            if (m.newBeans != null && Object.hasOwnProperty.call(m, "newBeans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.newBeans = typeof m.newBeans === "number" ? BigInt(m.newBeans) : $util.Long.fromBits(m.newBeans.low >>> 0, m.newBeans.high >>> 0, false).toBigInt();
                else if (typeof m.newBeans === "number")
                    d.newBeans = o.longs === String ? String(m.newBeans) : m.newBeans;
                else
                    d.newBeans = o.longs === String ? $util.Long.prototype.toString.call(m.newBeans) : o.longs === Number ? new $util.LongBits(m.newBeans.low >>> 0, m.newBeans.high >>> 0).toNumber() : m.newBeans;
            }
            if (m.scoreDelta != null && Object.hasOwnProperty.call(m, "scoreDelta")) {
                d.scoreDelta = m.scoreDelta;
            }
            if (m.newScore != null && Object.hasOwnProperty.call(m, "newScore")) {
                d.newScore = m.newScore;
            }
            return d;
        };

        /**
         * Converts this GomokuSettleDetail to JSON.
         * @function toJSON
         * @memberof proto.GomokuSettleDetail
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuSettleDetail.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuSettleDetail
         * @function getTypeUrl
         * @memberof proto.GomokuSettleDetail
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuSettleDetail.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuSettleDetail";
        };

        return GomokuSettleDetail;
    })();

    proto.GomokuReplaySummary = (function() {

        /**
         * Properties of a GomokuReplaySummary.
         * @memberof proto
         * @interface IGomokuReplaySummary
         * @property {number|Long|null} [replayId] GomokuReplaySummary replayId
         * @property {number|Long|null} [endedAt] GomokuReplaySummary endedAt
         * @property {number|Long|null} [expiresAt] GomokuReplaySummary expiresAt
         * @property {Array.<proto.IGomokuReplaySeat>|null} [players] GomokuReplaySummary players
         * @property {proto.GomokuPieceColor|null} [winner] GomokuReplaySummary winner
         * @property {proto.GomokuGameOverReason|null} [reason] GomokuReplaySummary reason
         * @property {number|null} [moveCount] GomokuReplaySummary moveCount
         * @property {number|null} [boardSize] GomokuReplaySummary boardSize
         */

        /**
         * Constructs a new GomokuReplaySummary.
         * @memberof proto
         * @classdesc Represents a GomokuReplaySummary.
         * @implements IGomokuReplaySummary
         * @constructor
         * @param {proto.IGomokuReplaySummary=} [p] Properties to set
         */
        function GomokuReplaySummary(p) {
            this.players = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplaySummary replayId.
         * @member {number|Long} replayId
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.replayId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuReplaySummary endedAt.
         * @member {number|Long} endedAt
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.endedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuReplaySummary expiresAt.
         * @member {number|Long} expiresAt
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.expiresAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuReplaySummary players.
         * @member {Array.<proto.IGomokuReplaySeat>} players
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.players = $util.emptyArray;

        /**
         * GomokuReplaySummary winner.
         * @member {proto.GomokuPieceColor} winner
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.winner = 0;

        /**
         * GomokuReplaySummary reason.
         * @member {proto.GomokuGameOverReason} reason
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.reason = 0;

        /**
         * GomokuReplaySummary moveCount.
         * @member {number} moveCount
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.moveCount = 0;

        /**
         * GomokuReplaySummary boardSize.
         * @member {number} boardSize
         * @memberof proto.GomokuReplaySummary
         * @instance
         */
        GomokuReplaySummary.prototype.boardSize = 0;

        /**
         * Creates a new GomokuReplaySummary instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {proto.IGomokuReplaySummary=} [properties] Properties to set
         * @returns {proto.GomokuReplaySummary} GomokuReplaySummary instance
         */
        GomokuReplaySummary.create = function create(properties) {
            return new GomokuReplaySummary(properties);
        };

        /**
         * Encodes the specified GomokuReplaySummary message. Does not implicitly {@link proto.GomokuReplaySummary.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {proto.IGomokuReplaySummary} m GomokuReplaySummary message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplaySummary.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId"))
                w.uint32(8).int64(m.replayId);
            if (m.endedAt != null && Object.hasOwnProperty.call(m, "endedAt"))
                w.uint32(16).int64(m.endedAt);
            if (m.expiresAt != null && Object.hasOwnProperty.call(m, "expiresAt"))
                w.uint32(24).int64(m.expiresAt);
            if (m.players != null && m.players.length) {
                for (var i = 0; i < m.players.length; ++i)
                    $root.proto.GomokuReplaySeat.encode(m.players[i], w.uint32(34).fork(), q + 1).ldelim();
            }
            if (m.winner != null && Object.hasOwnProperty.call(m, "winner"))
                w.uint32(40).int32(m.winner);
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason"))
                w.uint32(48).int32(m.reason);
            if (m.moveCount != null && Object.hasOwnProperty.call(m, "moveCount"))
                w.uint32(56).int32(m.moveCount);
            if (m.boardSize != null && Object.hasOwnProperty.call(m, "boardSize"))
                w.uint32(64).int32(m.boardSize);
            return w;
        };

        /**
         * Encodes the specified GomokuReplaySummary message, length delimited. Does not implicitly {@link proto.GomokuReplaySummary.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {proto.IGomokuReplaySummary} message GomokuReplaySummary message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplaySummary.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplaySummary message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplaySummary} GomokuReplaySummary
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplaySummary.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplaySummary();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.replayId = r.int64();
                        break;
                    }
                case 2: {
                        m.endedAt = r.int64();
                        break;
                    }
                case 3: {
                        m.expiresAt = r.int64();
                        break;
                    }
                case 4: {
                        if (!(m.players && m.players.length))
                            m.players = [];
                        m.players.push($root.proto.GomokuReplaySeat.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                case 5: {
                        m.winner = r.int32();
                        break;
                    }
                case 6: {
                        m.reason = r.int32();
                        break;
                    }
                case 7: {
                        m.moveCount = r.int32();
                        break;
                    }
                case 8: {
                        m.boardSize = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplaySummary message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplaySummary} GomokuReplaySummary
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplaySummary.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplaySummary message.
         * @function verify
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplaySummary.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (!$util.isInteger(m.replayId) && !(m.replayId && $util.isInteger(m.replayId.low) && $util.isInteger(m.replayId.high)))
                    return "replayId: integer|Long expected";
            }
            if (m.endedAt != null && Object.hasOwnProperty.call(m, "endedAt")) {
                if (!$util.isInteger(m.endedAt) && !(m.endedAt && $util.isInteger(m.endedAt.low) && $util.isInteger(m.endedAt.high)))
                    return "endedAt: integer|Long expected";
            }
            if (m.expiresAt != null && Object.hasOwnProperty.call(m, "expiresAt")) {
                if (!$util.isInteger(m.expiresAt) && !(m.expiresAt && $util.isInteger(m.expiresAt.low) && $util.isInteger(m.expiresAt.high)))
                    return "expiresAt: integer|Long expected";
            }
            if (m.players != null && Object.hasOwnProperty.call(m, "players")) {
                if (!Array.isArray(m.players))
                    return "players: array expected";
                for (var i = 0; i < m.players.length; ++i) {
                    {
                        var e = $root.proto.GomokuReplaySeat.verify(m.players[i], n + 1);
                        if (e)
                            return "players." + e;
                    }
                }
            }
            if (m.winner != null && Object.hasOwnProperty.call(m, "winner")) {
                switch (m.winner) {
                default:
                    return "winner: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                switch (m.reason) {
                default:
                    return "reason: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                    break;
                }
            }
            if (m.moveCount != null && Object.hasOwnProperty.call(m, "moveCount")) {
                if (!$util.isInteger(m.moveCount))
                    return "moveCount: integer expected";
            }
            if (m.boardSize != null && Object.hasOwnProperty.call(m, "boardSize")) {
                if (!$util.isInteger(m.boardSize))
                    return "boardSize: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuReplaySummary message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplaySummary} GomokuReplaySummary
         */
        GomokuReplaySummary.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplaySummary)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplaySummary: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplaySummary();
            if (d.replayId != null) {
                if ($util.Long)
                    m.replayId = $util.Long.fromValue(d.replayId, false);
                else if (typeof d.replayId === "string")
                    m.replayId = parseInt(d.replayId, 10);
                else if (typeof d.replayId === "number")
                    m.replayId = d.replayId;
                else if (typeof d.replayId === "object")
                    m.replayId = new $util.LongBits(d.replayId.low >>> 0, d.replayId.high >>> 0).toNumber();
            }
            if (d.endedAt != null) {
                if ($util.Long)
                    m.endedAt = $util.Long.fromValue(d.endedAt, false);
                else if (typeof d.endedAt === "string")
                    m.endedAt = parseInt(d.endedAt, 10);
                else if (typeof d.endedAt === "number")
                    m.endedAt = d.endedAt;
                else if (typeof d.endedAt === "object")
                    m.endedAt = new $util.LongBits(d.endedAt.low >>> 0, d.endedAt.high >>> 0).toNumber();
            }
            if (d.expiresAt != null) {
                if ($util.Long)
                    m.expiresAt = $util.Long.fromValue(d.expiresAt, false);
                else if (typeof d.expiresAt === "string")
                    m.expiresAt = parseInt(d.expiresAt, 10);
                else if (typeof d.expiresAt === "number")
                    m.expiresAt = d.expiresAt;
                else if (typeof d.expiresAt === "object")
                    m.expiresAt = new $util.LongBits(d.expiresAt.low >>> 0, d.expiresAt.high >>> 0).toNumber();
            }
            if (d.players) {
                if (!Array.isArray(d.players))
                    throw TypeError(".proto.GomokuReplaySummary.players: array expected");
                m.players = [];
                for (var i = 0; i < d.players.length; ++i) {
                    if (!$util.isObject(d.players[i]))
                        throw TypeError(".proto.GomokuReplaySummary.players: object expected");
                    m.players[i] = $root.proto.GomokuReplaySeat.fromObject(d.players[i], n + 1);
                }
            }
            switch (d.winner) {
            default:
                if (typeof d.winner === "number") {
                    m.winner = d.winner;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.winner = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.winner = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.winner = 2;
                break;
            }
            switch (d.reason) {
            default:
                if (typeof d.reason === "number") {
                    m.reason = d.reason;
                    break;
                }
                break;
            case "GomokuGameOverNone":
            case 0:
                m.reason = 0;
                break;
            case "GomokuGameOverFiveInRow":
            case 1:
                m.reason = 1;
                break;
            case "GomokuGameOverResign":
            case 2:
                m.reason = 2;
                break;
            case "GomokuGameOverDrawAgree":
            case 3:
                m.reason = 3;
                break;
            case "GomokuGameOverBoardFull":
            case 4:
                m.reason = 4;
                break;
            }
            if (d.moveCount != null) {
                m.moveCount = d.moveCount | 0;
            }
            if (d.boardSize != null) {
                m.boardSize = d.boardSize | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplaySummary message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {proto.GomokuReplaySummary} m GomokuReplaySummary
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplaySummary.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.players = [];
            }
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.replayId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.replayId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.endedAt = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.endedAt = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.expiresAt = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.expiresAt = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.winner = o.enums === String ? "GomokuPieceNone" : 0;
                d.reason = o.enums === String ? "GomokuGameOverNone" : 0;
                d.moveCount = 0;
                d.boardSize = 0;
            }
            if (m.replayId != null && Object.hasOwnProperty.call(m, "replayId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.replayId = typeof m.replayId === "number" ? BigInt(m.replayId) : $util.Long.fromBits(m.replayId.low >>> 0, m.replayId.high >>> 0, false).toBigInt();
                else if (typeof m.replayId === "number")
                    d.replayId = o.longs === String ? String(m.replayId) : m.replayId;
                else
                    d.replayId = o.longs === String ? $util.Long.prototype.toString.call(m.replayId) : o.longs === Number ? new $util.LongBits(m.replayId.low >>> 0, m.replayId.high >>> 0).toNumber() : m.replayId;
            }
            if (m.endedAt != null && Object.hasOwnProperty.call(m, "endedAt")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.endedAt = typeof m.endedAt === "number" ? BigInt(m.endedAt) : $util.Long.fromBits(m.endedAt.low >>> 0, m.endedAt.high >>> 0, false).toBigInt();
                else if (typeof m.endedAt === "number")
                    d.endedAt = o.longs === String ? String(m.endedAt) : m.endedAt;
                else
                    d.endedAt = o.longs === String ? $util.Long.prototype.toString.call(m.endedAt) : o.longs === Number ? new $util.LongBits(m.endedAt.low >>> 0, m.endedAt.high >>> 0).toNumber() : m.endedAt;
            }
            if (m.expiresAt != null && Object.hasOwnProperty.call(m, "expiresAt")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.expiresAt = typeof m.expiresAt === "number" ? BigInt(m.expiresAt) : $util.Long.fromBits(m.expiresAt.low >>> 0, m.expiresAt.high >>> 0, false).toBigInt();
                else if (typeof m.expiresAt === "number")
                    d.expiresAt = o.longs === String ? String(m.expiresAt) : m.expiresAt;
                else
                    d.expiresAt = o.longs === String ? $util.Long.prototype.toString.call(m.expiresAt) : o.longs === Number ? new $util.LongBits(m.expiresAt.low >>> 0, m.expiresAt.high >>> 0).toNumber() : m.expiresAt;
            }
            if (m.players && m.players.length) {
                d.players = [];
                for (var j = 0; j < m.players.length; ++j) {
                    d.players[j] = $root.proto.GomokuReplaySeat.toObject(m.players[j], o, q + 1);
                }
            }
            if (m.winner != null && Object.hasOwnProperty.call(m, "winner")) {
                d.winner = o.enums === String ? $root.proto.GomokuPieceColor[m.winner] === undefined ? m.winner : $root.proto.GomokuPieceColor[m.winner] : m.winner;
            }
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                d.reason = o.enums === String ? $root.proto.GomokuGameOverReason[m.reason] === undefined ? m.reason : $root.proto.GomokuGameOverReason[m.reason] : m.reason;
            }
            if (m.moveCount != null && Object.hasOwnProperty.call(m, "moveCount")) {
                d.moveCount = m.moveCount;
            }
            if (m.boardSize != null && Object.hasOwnProperty.call(m, "boardSize")) {
                d.boardSize = m.boardSize;
            }
            return d;
        };

        /**
         * Converts this GomokuReplaySummary to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplaySummary
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplaySummary.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplaySummary
         * @function getTypeUrl
         * @memberof proto.GomokuReplaySummary
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplaySummary.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplaySummary";
        };

        return GomokuReplaySummary;
    })();

    proto.GomokuReplaySeat = (function() {

        /**
         * Properties of a GomokuReplaySeat.
         * @memberof proto
         * @interface IGomokuReplaySeat
         * @property {number|Long|null} [playerId] GomokuReplaySeat playerId
         * @property {string|null} [nickname] GomokuReplaySeat nickname
         * @property {proto.GomokuPieceColor|null} [color] GomokuReplaySeat color
         */

        /**
         * Constructs a new GomokuReplaySeat.
         * @memberof proto
         * @classdesc Represents a GomokuReplaySeat.
         * @implements IGomokuReplaySeat
         * @constructor
         * @param {proto.IGomokuReplaySeat=} [p] Properties to set
         */
        function GomokuReplaySeat(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplaySeat playerId.
         * @member {number|Long} playerId
         * @memberof proto.GomokuReplaySeat
         * @instance
         */
        GomokuReplaySeat.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * GomokuReplaySeat nickname.
         * @member {string} nickname
         * @memberof proto.GomokuReplaySeat
         * @instance
         */
        GomokuReplaySeat.prototype.nickname = "";

        /**
         * GomokuReplaySeat color.
         * @member {proto.GomokuPieceColor} color
         * @memberof proto.GomokuReplaySeat
         * @instance
         */
        GomokuReplaySeat.prototype.color = 0;

        /**
         * Creates a new GomokuReplaySeat instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {proto.IGomokuReplaySeat=} [properties] Properties to set
         * @returns {proto.GomokuReplaySeat} GomokuReplaySeat instance
         */
        GomokuReplaySeat.create = function create(properties) {
            return new GomokuReplaySeat(properties);
        };

        /**
         * Encodes the specified GomokuReplaySeat message. Does not implicitly {@link proto.GomokuReplaySeat.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {proto.IGomokuReplaySeat} m GomokuReplaySeat message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplaySeat.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(8).int64(m.playerId);
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname"))
                w.uint32(18).string(m.nickname);
            if (m.color != null && Object.hasOwnProperty.call(m, "color"))
                w.uint32(24).int32(m.color);
            return w;
        };

        /**
         * Encodes the specified GomokuReplaySeat message, length delimited. Does not implicitly {@link proto.GomokuReplaySeat.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {proto.IGomokuReplaySeat} message GomokuReplaySeat message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplaySeat.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplaySeat message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplaySeat} GomokuReplaySeat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplaySeat.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplaySeat();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.playerId = r.int64();
                        break;
                    }
                case 2: {
                        m.nickname = r.string();
                        break;
                    }
                case 3: {
                        m.color = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplaySeat message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplaySeat} GomokuReplaySeat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplaySeat.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplaySeat message.
         * @function verify
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplaySeat.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                if (!$util.isString(m.nickname))
                    return "nickname: string expected";
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                switch (m.color) {
                default:
                    return "color: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a GomokuReplaySeat message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplaySeat} GomokuReplaySeat
         */
        GomokuReplaySeat.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplaySeat)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplaySeat: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplaySeat();
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.nickname != null) {
                m.nickname = String(d.nickname);
            }
            switch (d.color) {
            default:
                if (typeof d.color === "number") {
                    m.color = d.color;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.color = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.color = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.color = 2;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplaySeat message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {proto.GomokuReplaySeat} m GomokuReplaySeat
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplaySeat.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.nickname = "";
                d.color = o.enums === String ? "GomokuPieceNone" : 0;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                d.nickname = m.nickname;
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                d.color = o.enums === String ? $root.proto.GomokuPieceColor[m.color] === undefined ? m.color : $root.proto.GomokuPieceColor[m.color] : m.color;
            }
            return d;
        };

        /**
         * Converts this GomokuReplaySeat to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplaySeat
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplaySeat.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplaySeat
         * @function getTypeUrl
         * @memberof proto.GomokuReplaySeat
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplaySeat.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplaySeat";
        };

        return GomokuReplaySeat;
    })();

    proto.GomokuReplayAction = (function() {

        /**
         * Properties of a GomokuReplayAction.
         * @memberof proto
         * @interface IGomokuReplayAction
         * @property {proto.GomokuReplayActionKind|null} [kind] GomokuReplayAction kind
         * @property {proto.GomokuPieceColor|null} [color] GomokuReplayAction color
         * @property {number|null} [x] GomokuReplayAction x
         * @property {number|null} [y] GomokuReplayAction y
         */

        /**
         * Constructs a new GomokuReplayAction.
         * @memberof proto
         * @classdesc Represents a GomokuReplayAction.
         * @implements IGomokuReplayAction
         * @constructor
         * @param {proto.IGomokuReplayAction=} [p] Properties to set
         */
        function GomokuReplayAction(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GomokuReplayAction kind.
         * @member {proto.GomokuReplayActionKind} kind
         * @memberof proto.GomokuReplayAction
         * @instance
         */
        GomokuReplayAction.prototype.kind = 0;

        /**
         * GomokuReplayAction color.
         * @member {proto.GomokuPieceColor} color
         * @memberof proto.GomokuReplayAction
         * @instance
         */
        GomokuReplayAction.prototype.color = 0;

        /**
         * GomokuReplayAction x.
         * @member {number} x
         * @memberof proto.GomokuReplayAction
         * @instance
         */
        GomokuReplayAction.prototype.x = 0;

        /**
         * GomokuReplayAction y.
         * @member {number} y
         * @memberof proto.GomokuReplayAction
         * @instance
         */
        GomokuReplayAction.prototype.y = 0;

        /**
         * Creates a new GomokuReplayAction instance using the specified properties.
         * @function create
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {proto.IGomokuReplayAction=} [properties] Properties to set
         * @returns {proto.GomokuReplayAction} GomokuReplayAction instance
         */
        GomokuReplayAction.create = function create(properties) {
            return new GomokuReplayAction(properties);
        };

        /**
         * Encodes the specified GomokuReplayAction message. Does not implicitly {@link proto.GomokuReplayAction.verify|verify} messages.
         * @function encode
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {proto.IGomokuReplayAction} m GomokuReplayAction message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayAction.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.kind != null && Object.hasOwnProperty.call(m, "kind"))
                w.uint32(8).int32(m.kind);
            if (m.color != null && Object.hasOwnProperty.call(m, "color"))
                w.uint32(16).int32(m.color);
            if (m.x != null && Object.hasOwnProperty.call(m, "x"))
                w.uint32(24).int32(m.x);
            if (m.y != null && Object.hasOwnProperty.call(m, "y"))
                w.uint32(32).int32(m.y);
            return w;
        };

        /**
         * Encodes the specified GomokuReplayAction message, length delimited. Does not implicitly {@link proto.GomokuReplayAction.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {proto.IGomokuReplayAction} message GomokuReplayAction message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GomokuReplayAction.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GomokuReplayAction message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GomokuReplayAction} GomokuReplayAction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayAction.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GomokuReplayAction();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.kind = r.int32();
                        break;
                    }
                case 2: {
                        m.color = r.int32();
                        break;
                    }
                case 3: {
                        m.x = r.int32();
                        break;
                    }
                case 4: {
                        m.y = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GomokuReplayAction message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GomokuReplayAction} GomokuReplayAction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GomokuReplayAction.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GomokuReplayAction message.
         * @function verify
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GomokuReplayAction.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.kind != null && Object.hasOwnProperty.call(m, "kind")) {
                switch (m.kind) {
                default:
                    return "kind: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 5:
                    break;
                }
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                switch (m.color) {
                default:
                    return "color: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                if (!$util.isInteger(m.x))
                    return "x: integer expected";
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                if (!$util.isInteger(m.y))
                    return "y: integer expected";
            }
            return null;
        };

        /**
         * Creates a GomokuReplayAction message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GomokuReplayAction} GomokuReplayAction
         */
        GomokuReplayAction.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GomokuReplayAction)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GomokuReplayAction: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GomokuReplayAction();
            switch (d.kind) {
            default:
                if (typeof d.kind === "number") {
                    m.kind = d.kind;
                    break;
                }
                break;
            case "GomokuReplayUnknown":
            case 0:
                m.kind = 0;
                break;
            case "GomokuReplayMove":
            case 1:
                m.kind = 1;
                break;
            case "GomokuReplayResign":
            case 2:
                m.kind = 2;
                break;
            case "GomokuReplayOfferDraw":
            case 3:
                m.kind = 3;
                break;
            case "GomokuReplayRejectDraw":
            case 4:
                m.kind = 4;
                break;
            case "GomokuReplayAcceptDraw":
            case 5:
                m.kind = 5;
                break;
            }
            switch (d.color) {
            default:
                if (typeof d.color === "number") {
                    m.color = d.color;
                    break;
                }
                break;
            case "GomokuPieceNone":
            case 0:
                m.color = 0;
                break;
            case "GomokuPieceBlack":
            case 1:
                m.color = 1;
                break;
            case "GomokuPieceWhite":
            case 2:
                m.color = 2;
                break;
            }
            if (d.x != null) {
                m.x = d.x | 0;
            }
            if (d.y != null) {
                m.y = d.y | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a GomokuReplayAction message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {proto.GomokuReplayAction} m GomokuReplayAction
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GomokuReplayAction.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.kind = o.enums === String ? "GomokuReplayUnknown" : 0;
                d.color = o.enums === String ? "GomokuPieceNone" : 0;
                d.x = 0;
                d.y = 0;
            }
            if (m.kind != null && Object.hasOwnProperty.call(m, "kind")) {
                d.kind = o.enums === String ? $root.proto.GomokuReplayActionKind[m.kind] === undefined ? m.kind : $root.proto.GomokuReplayActionKind[m.kind] : m.kind;
            }
            if (m.color != null && Object.hasOwnProperty.call(m, "color")) {
                d.color = o.enums === String ? $root.proto.GomokuPieceColor[m.color] === undefined ? m.color : $root.proto.GomokuPieceColor[m.color] : m.color;
            }
            if (m.x != null && Object.hasOwnProperty.call(m, "x")) {
                d.x = m.x;
            }
            if (m.y != null && Object.hasOwnProperty.call(m, "y")) {
                d.y = m.y;
            }
            return d;
        };

        /**
         * Converts this GomokuReplayAction to JSON.
         * @function toJSON
         * @memberof proto.GomokuReplayAction
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GomokuReplayAction.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GomokuReplayAction
         * @function getTypeUrl
         * @memberof proto.GomokuReplayAction
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GomokuReplayAction.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GomokuReplayAction";
        };

        return GomokuReplayAction;
    })();

    /**
     * GomokuReplayActionKind enum.
     * @name proto.GomokuReplayActionKind
     * @enum {number}
     * @property {number} GomokuReplayUnknown=0 GomokuReplayUnknown value
     * @property {number} GomokuReplayMove=1 GomokuReplayMove value
     * @property {number} GomokuReplayResign=2 GomokuReplayResign value
     * @property {number} GomokuReplayOfferDraw=3 GomokuReplayOfferDraw value
     * @property {number} GomokuReplayRejectDraw=4 GomokuReplayRejectDraw value
     * @property {number} GomokuReplayAcceptDraw=5 GomokuReplayAcceptDraw value
     */
    proto.GomokuReplayActionKind = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "GomokuReplayUnknown"] = 0;
        values[valuesById[1] = "GomokuReplayMove"] = 1;
        values[valuesById[2] = "GomokuReplayResign"] = 2;
        values[valuesById[3] = "GomokuReplayOfferDraw"] = 3;
        values[valuesById[4] = "GomokuReplayRejectDraw"] = 4;
        values[valuesById[5] = "GomokuReplayAcceptDraw"] = 5;
        return values;
    })();

    proto.HeartBeatReq = (function() {

        /**
         * Properties of a HeartBeatReq.
         * @memberof proto
         * @interface IHeartBeatReq
         * @property {number|Long|null} [clientTime] HeartBeatReq clientTime
         */

        /**
         * Constructs a new HeartBeatReq.
         * @memberof proto
         * @classdesc Represents a HeartBeatReq.
         * @implements IHeartBeatReq
         * @constructor
         * @param {proto.IHeartBeatReq=} [p] Properties to set
         */
        function HeartBeatReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * HeartBeatReq clientTime.
         * @member {number|Long} clientTime
         * @memberof proto.HeartBeatReq
         * @instance
         */
        HeartBeatReq.prototype.clientTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new HeartBeatReq instance using the specified properties.
         * @function create
         * @memberof proto.HeartBeatReq
         * @static
         * @param {proto.IHeartBeatReq=} [properties] Properties to set
         * @returns {proto.HeartBeatReq} HeartBeatReq instance
         */
        HeartBeatReq.create = function create(properties) {
            return new HeartBeatReq(properties);
        };

        /**
         * Encodes the specified HeartBeatReq message. Does not implicitly {@link proto.HeartBeatReq.verify|verify} messages.
         * @function encode
         * @memberof proto.HeartBeatReq
         * @static
         * @param {proto.IHeartBeatReq} m HeartBeatReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeartBeatReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.clientTime != null && Object.hasOwnProperty.call(m, "clientTime"))
                w.uint32(8).int64(m.clientTime);
            return w;
        };

        /**
         * Encodes the specified HeartBeatReq message, length delimited. Does not implicitly {@link proto.HeartBeatReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.HeartBeatReq
         * @static
         * @param {proto.IHeartBeatReq} message HeartBeatReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeartBeatReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a HeartBeatReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.HeartBeatReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.HeartBeatReq} HeartBeatReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeartBeatReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.HeartBeatReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.clientTime = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a HeartBeatReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.HeartBeatReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.HeartBeatReq} HeartBeatReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeartBeatReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a HeartBeatReq message.
         * @function verify
         * @memberof proto.HeartBeatReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        HeartBeatReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.clientTime != null && Object.hasOwnProperty.call(m, "clientTime")) {
                if (!$util.isInteger(m.clientTime) && !(m.clientTime && $util.isInteger(m.clientTime.low) && $util.isInteger(m.clientTime.high)))
                    return "clientTime: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a HeartBeatReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.HeartBeatReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.HeartBeatReq} HeartBeatReq
         */
        HeartBeatReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.HeartBeatReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.HeartBeatReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.HeartBeatReq();
            if (d.clientTime != null) {
                if ($util.Long)
                    m.clientTime = $util.Long.fromValue(d.clientTime, false);
                else if (typeof d.clientTime === "string")
                    m.clientTime = parseInt(d.clientTime, 10);
                else if (typeof d.clientTime === "number")
                    m.clientTime = d.clientTime;
                else if (typeof d.clientTime === "object")
                    m.clientTime = new $util.LongBits(d.clientTime.low >>> 0, d.clientTime.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a HeartBeatReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.HeartBeatReq
         * @static
         * @param {proto.HeartBeatReq} m HeartBeatReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        HeartBeatReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.clientTime = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.clientTime = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.clientTime != null && Object.hasOwnProperty.call(m, "clientTime")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.clientTime = typeof m.clientTime === "number" ? BigInt(m.clientTime) : $util.Long.fromBits(m.clientTime.low >>> 0, m.clientTime.high >>> 0, false).toBigInt();
                else if (typeof m.clientTime === "number")
                    d.clientTime = o.longs === String ? String(m.clientTime) : m.clientTime;
                else
                    d.clientTime = o.longs === String ? $util.Long.prototype.toString.call(m.clientTime) : o.longs === Number ? new $util.LongBits(m.clientTime.low >>> 0, m.clientTime.high >>> 0).toNumber() : m.clientTime;
            }
            return d;
        };

        /**
         * Converts this HeartBeatReq to JSON.
         * @function toJSON
         * @memberof proto.HeartBeatReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        HeartBeatReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for HeartBeatReq
         * @function getTypeUrl
         * @memberof proto.HeartBeatReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        HeartBeatReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.HeartBeatReq";
        };

        return HeartBeatReq;
    })();

    proto.HeartBeatResp = (function() {

        /**
         * Properties of a HeartBeatResp.
         * @memberof proto
         * @interface IHeartBeatResp
         * @property {number|Long|null} [serverTime] HeartBeatResp serverTime
         */

        /**
         * Constructs a new HeartBeatResp.
         * @memberof proto
         * @classdesc Represents a HeartBeatResp.
         * @implements IHeartBeatResp
         * @constructor
         * @param {proto.IHeartBeatResp=} [p] Properties to set
         */
        function HeartBeatResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * HeartBeatResp serverTime.
         * @member {number|Long} serverTime
         * @memberof proto.HeartBeatResp
         * @instance
         */
        HeartBeatResp.prototype.serverTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new HeartBeatResp instance using the specified properties.
         * @function create
         * @memberof proto.HeartBeatResp
         * @static
         * @param {proto.IHeartBeatResp=} [properties] Properties to set
         * @returns {proto.HeartBeatResp} HeartBeatResp instance
         */
        HeartBeatResp.create = function create(properties) {
            return new HeartBeatResp(properties);
        };

        /**
         * Encodes the specified HeartBeatResp message. Does not implicitly {@link proto.HeartBeatResp.verify|verify} messages.
         * @function encode
         * @memberof proto.HeartBeatResp
         * @static
         * @param {proto.IHeartBeatResp} m HeartBeatResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeartBeatResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime"))
                w.uint32(8).int64(m.serverTime);
            return w;
        };

        /**
         * Encodes the specified HeartBeatResp message, length delimited. Does not implicitly {@link proto.HeartBeatResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.HeartBeatResp
         * @static
         * @param {proto.IHeartBeatResp} message HeartBeatResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        HeartBeatResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a HeartBeatResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.HeartBeatResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.HeartBeatResp} HeartBeatResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeartBeatResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.HeartBeatResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.serverTime = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a HeartBeatResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.HeartBeatResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.HeartBeatResp} HeartBeatResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        HeartBeatResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a HeartBeatResp message.
         * @function verify
         * @memberof proto.HeartBeatResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        HeartBeatResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (!$util.isInteger(m.serverTime) && !(m.serverTime && $util.isInteger(m.serverTime.low) && $util.isInteger(m.serverTime.high)))
                    return "serverTime: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a HeartBeatResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.HeartBeatResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.HeartBeatResp} HeartBeatResp
         */
        HeartBeatResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.HeartBeatResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.HeartBeatResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.HeartBeatResp();
            if (d.serverTime != null) {
                if ($util.Long)
                    m.serverTime = $util.Long.fromValue(d.serverTime, false);
                else if (typeof d.serverTime === "string")
                    m.serverTime = parseInt(d.serverTime, 10);
                else if (typeof d.serverTime === "number")
                    m.serverTime = d.serverTime;
                else if (typeof d.serverTime === "object")
                    m.serverTime = new $util.LongBits(d.serverTime.low >>> 0, d.serverTime.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a HeartBeatResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.HeartBeatResp
         * @static
         * @param {proto.HeartBeatResp} m HeartBeatResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        HeartBeatResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.serverTime = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.serverTime = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.serverTime = typeof m.serverTime === "number" ? BigInt(m.serverTime) : $util.Long.fromBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0, false).toBigInt();
                else if (typeof m.serverTime === "number")
                    d.serverTime = o.longs === String ? String(m.serverTime) : m.serverTime;
                else
                    d.serverTime = o.longs === String ? $util.Long.prototype.toString.call(m.serverTime) : o.longs === Number ? new $util.LongBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0).toNumber() : m.serverTime;
            }
            return d;
        };

        /**
         * Converts this HeartBeatResp to JSON.
         * @function toJSON
         * @memberof proto.HeartBeatResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        HeartBeatResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for HeartBeatResp
         * @function getTypeUrl
         * @memberof proto.HeartBeatResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        HeartBeatResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.HeartBeatResp";
        };

        return HeartBeatResp;
    })();

    proto.AccountLoginReq = (function() {

        /**
         * Properties of an AccountLoginReq.
         * @memberof proto
         * @interface IAccountLoginReq
         * @property {proto.LoginType|null} [loginType] AccountLoginReq loginType
         * @property {string|null} [loginName] AccountLoginReq loginName
         * @property {string|null} [token] AccountLoginReq token
         */

        /**
         * Constructs a new AccountLoginReq.
         * @memberof proto
         * @classdesc Represents an AccountLoginReq.
         * @implements IAccountLoginReq
         * @constructor
         * @param {proto.IAccountLoginReq=} [p] Properties to set
         */
        function AccountLoginReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * AccountLoginReq loginType.
         * @member {proto.LoginType} loginType
         * @memberof proto.AccountLoginReq
         * @instance
         */
        AccountLoginReq.prototype.loginType = 0;

        /**
         * AccountLoginReq loginName.
         * @member {string} loginName
         * @memberof proto.AccountLoginReq
         * @instance
         */
        AccountLoginReq.prototype.loginName = "";

        /**
         * AccountLoginReq token.
         * @member {string} token
         * @memberof proto.AccountLoginReq
         * @instance
         */
        AccountLoginReq.prototype.token = "";

        /**
         * Creates a new AccountLoginReq instance using the specified properties.
         * @function create
         * @memberof proto.AccountLoginReq
         * @static
         * @param {proto.IAccountLoginReq=} [properties] Properties to set
         * @returns {proto.AccountLoginReq} AccountLoginReq instance
         */
        AccountLoginReq.create = function create(properties) {
            return new AccountLoginReq(properties);
        };

        /**
         * Encodes the specified AccountLoginReq message. Does not implicitly {@link proto.AccountLoginReq.verify|verify} messages.
         * @function encode
         * @memberof proto.AccountLoginReq
         * @static
         * @param {proto.IAccountLoginReq} m AccountLoginReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLoginReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.loginType != null && Object.hasOwnProperty.call(m, "loginType"))
                w.uint32(8).int32(m.loginType);
            if (m.loginName != null && Object.hasOwnProperty.call(m, "loginName"))
                w.uint32(18).string(m.loginName);
            if (m.token != null && Object.hasOwnProperty.call(m, "token"))
                w.uint32(26).string(m.token);
            return w;
        };

        /**
         * Encodes the specified AccountLoginReq message, length delimited. Does not implicitly {@link proto.AccountLoginReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.AccountLoginReq
         * @static
         * @param {proto.IAccountLoginReq} message AccountLoginReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLoginReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes an AccountLoginReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.AccountLoginReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.AccountLoginReq} AccountLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLoginReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.AccountLoginReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.loginType = r.int32();
                        break;
                    }
                case 2: {
                        m.loginName = r.string();
                        break;
                    }
                case 3: {
                        m.token = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes an AccountLoginReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.AccountLoginReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.AccountLoginReq} AccountLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLoginReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an AccountLoginReq message.
         * @function verify
         * @memberof proto.AccountLoginReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        AccountLoginReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.loginType != null && Object.hasOwnProperty.call(m, "loginType")) {
                switch (m.loginType) {
                default:
                    return "loginType: enum value expected";
                case 0:
                case 1:
                    break;
                }
            }
            if (m.loginName != null && Object.hasOwnProperty.call(m, "loginName")) {
                if (!$util.isString(m.loginName))
                    return "loginName: string expected";
            }
            if (m.token != null && Object.hasOwnProperty.call(m, "token")) {
                if (!$util.isString(m.token))
                    return "token: string expected";
            }
            return null;
        };

        /**
         * Creates an AccountLoginReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.AccountLoginReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.AccountLoginReq} AccountLoginReq
         */
        AccountLoginReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.AccountLoginReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.AccountLoginReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.AccountLoginReq();
            switch (d.loginType) {
            default:
                if (typeof d.loginType === "number") {
                    m.loginType = d.loginType;
                    break;
                }
                break;
            case "LoginUnknown":
            case 0:
                m.loginType = 0;
                break;
            case "LoginDebug":
            case 1:
                m.loginType = 1;
                break;
            }
            if (d.loginName != null) {
                m.loginName = String(d.loginName);
            }
            if (d.token != null) {
                m.token = String(d.token);
            }
            return m;
        };

        /**
         * Creates a plain object from an AccountLoginReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.AccountLoginReq
         * @static
         * @param {proto.AccountLoginReq} m AccountLoginReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        AccountLoginReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.loginType = o.enums === String ? "LoginUnknown" : 0;
                d.loginName = "";
                d.token = "";
            }
            if (m.loginType != null && Object.hasOwnProperty.call(m, "loginType")) {
                d.loginType = o.enums === String ? $root.proto.LoginType[m.loginType] === undefined ? m.loginType : $root.proto.LoginType[m.loginType] : m.loginType;
            }
            if (m.loginName != null && Object.hasOwnProperty.call(m, "loginName")) {
                d.loginName = m.loginName;
            }
            if (m.token != null && Object.hasOwnProperty.call(m, "token")) {
                d.token = m.token;
            }
            return d;
        };

        /**
         * Converts this AccountLoginReq to JSON.
         * @function toJSON
         * @memberof proto.AccountLoginReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        AccountLoginReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for AccountLoginReq
         * @function getTypeUrl
         * @memberof proto.AccountLoginReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        AccountLoginReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.AccountLoginReq";
        };

        return AccountLoginReq;
    })();

    proto.AccountLoginResp = (function() {

        /**
         * Properties of an AccountLoginResp.
         * @memberof proto
         * @interface IAccountLoginResp
         * @property {string|null} [accountId] AccountLoginResp accountId
         * @property {proto.ISectorInfo|null} [defaultSector] AccountLoginResp defaultSector
         */

        /**
         * Constructs a new AccountLoginResp.
         * @memberof proto
         * @classdesc Represents an AccountLoginResp.
         * @implements IAccountLoginResp
         * @constructor
         * @param {proto.IAccountLoginResp=} [p] Properties to set
         */
        function AccountLoginResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * AccountLoginResp accountId.
         * @member {string} accountId
         * @memberof proto.AccountLoginResp
         * @instance
         */
        AccountLoginResp.prototype.accountId = "";

        /**
         * AccountLoginResp defaultSector.
         * @member {proto.ISectorInfo|null|undefined} defaultSector
         * @memberof proto.AccountLoginResp
         * @instance
         */
        AccountLoginResp.prototype.defaultSector = null;

        /**
         * Creates a new AccountLoginResp instance using the specified properties.
         * @function create
         * @memberof proto.AccountLoginResp
         * @static
         * @param {proto.IAccountLoginResp=} [properties] Properties to set
         * @returns {proto.AccountLoginResp} AccountLoginResp instance
         */
        AccountLoginResp.create = function create(properties) {
            return new AccountLoginResp(properties);
        };

        /**
         * Encodes the specified AccountLoginResp message. Does not implicitly {@link proto.AccountLoginResp.verify|verify} messages.
         * @function encode
         * @memberof proto.AccountLoginResp
         * @static
         * @param {proto.IAccountLoginResp} m AccountLoginResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLoginResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.accountId != null && Object.hasOwnProperty.call(m, "accountId"))
                w.uint32(10).string(m.accountId);
            if (m.defaultSector != null && Object.hasOwnProperty.call(m, "defaultSector"))
                $root.proto.SectorInfo.encode(m.defaultSector, w.uint32(18).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified AccountLoginResp message, length delimited. Does not implicitly {@link proto.AccountLoginResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.AccountLoginResp
         * @static
         * @param {proto.IAccountLoginResp} message AccountLoginResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLoginResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes an AccountLoginResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.AccountLoginResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.AccountLoginResp} AccountLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLoginResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.AccountLoginResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.accountId = r.string();
                        break;
                    }
                case 2: {
                        m.defaultSector = $root.proto.SectorInfo.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes an AccountLoginResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.AccountLoginResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.AccountLoginResp} AccountLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLoginResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an AccountLoginResp message.
         * @function verify
         * @memberof proto.AccountLoginResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        AccountLoginResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.accountId != null && Object.hasOwnProperty.call(m, "accountId")) {
                if (!$util.isString(m.accountId))
                    return "accountId: string expected";
            }
            if (m.defaultSector != null && Object.hasOwnProperty.call(m, "defaultSector")) {
                {
                    var e = $root.proto.SectorInfo.verify(m.defaultSector, n + 1);
                    if (e)
                        return "defaultSector." + e;
                }
            }
            return null;
        };

        /**
         * Creates an AccountLoginResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.AccountLoginResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.AccountLoginResp} AccountLoginResp
         */
        AccountLoginResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.AccountLoginResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.AccountLoginResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.AccountLoginResp();
            if (d.accountId != null) {
                m.accountId = String(d.accountId);
            }
            if (d.defaultSector != null) {
                if (!$util.isObject(d.defaultSector))
                    throw TypeError(".proto.AccountLoginResp.defaultSector: object expected");
                m.defaultSector = $root.proto.SectorInfo.fromObject(d.defaultSector, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from an AccountLoginResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.AccountLoginResp
         * @static
         * @param {proto.AccountLoginResp} m AccountLoginResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        AccountLoginResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.accountId = "";
                d.defaultSector = null;
            }
            if (m.accountId != null && Object.hasOwnProperty.call(m, "accountId")) {
                d.accountId = m.accountId;
            }
            if (m.defaultSector != null && Object.hasOwnProperty.call(m, "defaultSector")) {
                d.defaultSector = $root.proto.SectorInfo.toObject(m.defaultSector, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this AccountLoginResp to JSON.
         * @function toJSON
         * @memberof proto.AccountLoginResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        AccountLoginResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for AccountLoginResp
         * @function getTypeUrl
         * @memberof proto.AccountLoginResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        AccountLoginResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.AccountLoginResp";
        };

        return AccountLoginResp;
    })();

    proto.SectorListReq = (function() {

        /**
         * Properties of a SectorListReq.
         * @memberof proto
         * @interface ISectorListReq
         */

        /**
         * Constructs a new SectorListReq.
         * @memberof proto
         * @classdesc Represents a SectorListReq.
         * @implements ISectorListReq
         * @constructor
         * @param {proto.ISectorListReq=} [p] Properties to set
         */
        function SectorListReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new SectorListReq instance using the specified properties.
         * @function create
         * @memberof proto.SectorListReq
         * @static
         * @param {proto.ISectorListReq=} [properties] Properties to set
         * @returns {proto.SectorListReq} SectorListReq instance
         */
        SectorListReq.create = function create(properties) {
            return new SectorListReq(properties);
        };

        /**
         * Encodes the specified SectorListReq message. Does not implicitly {@link proto.SectorListReq.verify|verify} messages.
         * @function encode
         * @memberof proto.SectorListReq
         * @static
         * @param {proto.ISectorListReq} m SectorListReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorListReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified SectorListReq message, length delimited. Does not implicitly {@link proto.SectorListReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.SectorListReq
         * @static
         * @param {proto.ISectorListReq} message SectorListReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorListReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a SectorListReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.SectorListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.SectorListReq} SectorListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorListReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.SectorListReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a SectorListReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.SectorListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.SectorListReq} SectorListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorListReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a SectorListReq message.
         * @function verify
         * @memberof proto.SectorListReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        SectorListReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a SectorListReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.SectorListReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.SectorListReq} SectorListReq
         */
        SectorListReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.SectorListReq)
                return d;
            return new $root.proto.SectorListReq();
        };

        /**
         * Creates a plain object from a SectorListReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.SectorListReq
         * @static
         * @param {proto.SectorListReq} m SectorListReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        SectorListReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this SectorListReq to JSON.
         * @function toJSON
         * @memberof proto.SectorListReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        SectorListReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for SectorListReq
         * @function getTypeUrl
         * @memberof proto.SectorListReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        SectorListReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.SectorListReq";
        };

        return SectorListReq;
    })();

    proto.SectorListResp = (function() {

        /**
         * Properties of a SectorListResp.
         * @memberof proto
         * @interface ISectorListResp
         * @property {Array.<proto.ISectorInfo>|null} [sectors] SectorListResp sectors
         */

        /**
         * Constructs a new SectorListResp.
         * @memberof proto
         * @classdesc Represents a SectorListResp.
         * @implements ISectorListResp
         * @constructor
         * @param {proto.ISectorListResp=} [p] Properties to set
         */
        function SectorListResp(p) {
            this.sectors = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * SectorListResp sectors.
         * @member {Array.<proto.ISectorInfo>} sectors
         * @memberof proto.SectorListResp
         * @instance
         */
        SectorListResp.prototype.sectors = $util.emptyArray;

        /**
         * Creates a new SectorListResp instance using the specified properties.
         * @function create
         * @memberof proto.SectorListResp
         * @static
         * @param {proto.ISectorListResp=} [properties] Properties to set
         * @returns {proto.SectorListResp} SectorListResp instance
         */
        SectorListResp.create = function create(properties) {
            return new SectorListResp(properties);
        };

        /**
         * Encodes the specified SectorListResp message. Does not implicitly {@link proto.SectorListResp.verify|verify} messages.
         * @function encode
         * @memberof proto.SectorListResp
         * @static
         * @param {proto.ISectorListResp} m SectorListResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorListResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.sectors != null && m.sectors.length) {
                for (var i = 0; i < m.sectors.length; ++i)
                    $root.proto.SectorInfo.encode(m.sectors[i], w.uint32(10).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified SectorListResp message, length delimited. Does not implicitly {@link proto.SectorListResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.SectorListResp
         * @static
         * @param {proto.ISectorListResp} message SectorListResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SectorListResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a SectorListResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.SectorListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.SectorListResp} SectorListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorListResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.SectorListResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        if (!(m.sectors && m.sectors.length))
                            m.sectors = [];
                        m.sectors.push($root.proto.SectorInfo.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a SectorListResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.SectorListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.SectorListResp} SectorListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SectorListResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a SectorListResp message.
         * @function verify
         * @memberof proto.SectorListResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        SectorListResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.sectors != null && Object.hasOwnProperty.call(m, "sectors")) {
                if (!Array.isArray(m.sectors))
                    return "sectors: array expected";
                for (var i = 0; i < m.sectors.length; ++i) {
                    {
                        var e = $root.proto.SectorInfo.verify(m.sectors[i], n + 1);
                        if (e)
                            return "sectors." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a SectorListResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.SectorListResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.SectorListResp} SectorListResp
         */
        SectorListResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.SectorListResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.SectorListResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.SectorListResp();
            if (d.sectors) {
                if (!Array.isArray(d.sectors))
                    throw TypeError(".proto.SectorListResp.sectors: array expected");
                m.sectors = [];
                for (var i = 0; i < d.sectors.length; ++i) {
                    if (!$util.isObject(d.sectors[i]))
                        throw TypeError(".proto.SectorListResp.sectors: object expected");
                    m.sectors[i] = $root.proto.SectorInfo.fromObject(d.sectors[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a SectorListResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.SectorListResp
         * @static
         * @param {proto.SectorListResp} m SectorListResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        SectorListResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.sectors = [];
            }
            if (m.sectors && m.sectors.length) {
                d.sectors = [];
                for (var j = 0; j < m.sectors.length; ++j) {
                    d.sectors[j] = $root.proto.SectorInfo.toObject(m.sectors[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this SectorListResp to JSON.
         * @function toJSON
         * @memberof proto.SectorListResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        SectorListResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for SectorListResp
         * @function getTypeUrl
         * @memberof proto.SectorListResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        SectorListResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.SectorListResp";
        };

        return SectorListResp;
    })();

    proto.PlayerLoginReq = (function() {

        /**
         * Properties of a PlayerLoginReq.
         * @memberof proto
         * @interface IPlayerLoginReq
         * @property {number|null} [sectorId] PlayerLoginReq sectorId
         */

        /**
         * Constructs a new PlayerLoginReq.
         * @memberof proto
         * @classdesc Represents a PlayerLoginReq.
         * @implements IPlayerLoginReq
         * @constructor
         * @param {proto.IPlayerLoginReq=} [p] Properties to set
         */
        function PlayerLoginReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerLoginReq sectorId.
         * @member {number} sectorId
         * @memberof proto.PlayerLoginReq
         * @instance
         */
        PlayerLoginReq.prototype.sectorId = 0;

        /**
         * Creates a new PlayerLoginReq instance using the specified properties.
         * @function create
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {proto.IPlayerLoginReq=} [properties] Properties to set
         * @returns {proto.PlayerLoginReq} PlayerLoginReq instance
         */
        PlayerLoginReq.create = function create(properties) {
            return new PlayerLoginReq(properties);
        };

        /**
         * Encodes the specified PlayerLoginReq message. Does not implicitly {@link proto.PlayerLoginReq.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {proto.IPlayerLoginReq} m PlayerLoginReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId"))
                w.uint32(8).int32(m.sectorId);
            return w;
        };

        /**
         * Encodes the specified PlayerLoginReq message, length delimited. Does not implicitly {@link proto.PlayerLoginReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {proto.IPlayerLoginReq} message PlayerLoginReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerLoginReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerLoginReq} PlayerLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerLoginReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.sectorId = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerLoginReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerLoginReq} PlayerLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerLoginReq message.
         * @function verify
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerLoginReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                if (!$util.isInteger(m.sectorId))
                    return "sectorId: integer expected";
            }
            return null;
        };

        /**
         * Creates a PlayerLoginReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerLoginReq} PlayerLoginReq
         */
        PlayerLoginReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerLoginReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerLoginReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerLoginReq();
            if (d.sectorId != null) {
                m.sectorId = d.sectorId | 0;
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerLoginReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {proto.PlayerLoginReq} m PlayerLoginReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerLoginReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.sectorId = 0;
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                d.sectorId = m.sectorId;
            }
            return d;
        };

        /**
         * Converts this PlayerLoginReq to JSON.
         * @function toJSON
         * @memberof proto.PlayerLoginReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerLoginReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerLoginReq
         * @function getTypeUrl
         * @memberof proto.PlayerLoginReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerLoginReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerLoginReq";
        };

        return PlayerLoginReq;
    })();

    proto.PlayerLoginResp = (function() {

        /**
         * Properties of a PlayerLoginResp.
         * @memberof proto
         * @interface IPlayerLoginResp
         * @property {proto.ErrorCode|null} [code] PlayerLoginResp code
         * @property {proto.IPlayerBrief|null} [player] PlayerLoginResp player
         * @property {number|null} [sectorId] PlayerLoginResp sectorId
         * @property {number|Long|null} [serverTime] PlayerLoginResp serverTime
         */

        /**
         * Constructs a new PlayerLoginResp.
         * @memberof proto
         * @classdesc Represents a PlayerLoginResp.
         * @implements IPlayerLoginResp
         * @constructor
         * @param {proto.IPlayerLoginResp=} [p] Properties to set
         */
        function PlayerLoginResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerLoginResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.PlayerLoginResp
         * @instance
         */
        PlayerLoginResp.prototype.code = 0;

        /**
         * PlayerLoginResp player.
         * @member {proto.IPlayerBrief|null|undefined} player
         * @memberof proto.PlayerLoginResp
         * @instance
         */
        PlayerLoginResp.prototype.player = null;

        /**
         * PlayerLoginResp sectorId.
         * @member {number} sectorId
         * @memberof proto.PlayerLoginResp
         * @instance
         */
        PlayerLoginResp.prototype.sectorId = 0;

        /**
         * PlayerLoginResp serverTime.
         * @member {number|Long} serverTime
         * @memberof proto.PlayerLoginResp
         * @instance
         */
        PlayerLoginResp.prototype.serverTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new PlayerLoginResp instance using the specified properties.
         * @function create
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {proto.IPlayerLoginResp=} [properties] Properties to set
         * @returns {proto.PlayerLoginResp} PlayerLoginResp instance
         */
        PlayerLoginResp.create = function create(properties) {
            return new PlayerLoginResp(properties);
        };

        /**
         * Encodes the specified PlayerLoginResp message. Does not implicitly {@link proto.PlayerLoginResp.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {proto.IPlayerLoginResp} m PlayerLoginResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.player != null && Object.hasOwnProperty.call(m, "player"))
                $root.proto.PlayerBrief.encode(m.player, w.uint32(18).fork(), q + 1).ldelim();
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId"))
                w.uint32(24).int32(m.sectorId);
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime"))
                w.uint32(32).int64(m.serverTime);
            return w;
        };

        /**
         * Encodes the specified PlayerLoginResp message, length delimited. Does not implicitly {@link proto.PlayerLoginResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {proto.IPlayerLoginResp} message PlayerLoginResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerLoginResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerLoginResp} PlayerLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerLoginResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.player = $root.proto.PlayerBrief.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 3: {
                        m.sectorId = r.int32();
                        break;
                    }
                case 4: {
                        m.serverTime = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerLoginResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerLoginResp} PlayerLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerLoginResp message.
         * @function verify
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerLoginResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                {
                    var e = $root.proto.PlayerBrief.verify(m.player, n + 1);
                    if (e)
                        return "player." + e;
                }
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                if (!$util.isInteger(m.sectorId))
                    return "sectorId: integer expected";
            }
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (!$util.isInteger(m.serverTime) && !(m.serverTime && $util.isInteger(m.serverTime.low) && $util.isInteger(m.serverTime.high)))
                    return "serverTime: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a PlayerLoginResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerLoginResp} PlayerLoginResp
         */
        PlayerLoginResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerLoginResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerLoginResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerLoginResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.player != null) {
                if (!$util.isObject(d.player))
                    throw TypeError(".proto.PlayerLoginResp.player: object expected");
                m.player = $root.proto.PlayerBrief.fromObject(d.player, n + 1);
            }
            if (d.sectorId != null) {
                m.sectorId = d.sectorId | 0;
            }
            if (d.serverTime != null) {
                if ($util.Long)
                    m.serverTime = $util.Long.fromValue(d.serverTime, false);
                else if (typeof d.serverTime === "string")
                    m.serverTime = parseInt(d.serverTime, 10);
                else if (typeof d.serverTime === "number")
                    m.serverTime = d.serverTime;
                else if (typeof d.serverTime === "object")
                    m.serverTime = new $util.LongBits(d.serverTime.low >>> 0, d.serverTime.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerLoginResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {proto.PlayerLoginResp} m PlayerLoginResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerLoginResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.player = null;
                d.sectorId = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.serverTime = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.serverTime = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                d.player = $root.proto.PlayerBrief.toObject(m.player, o, q + 1);
            }
            if (m.sectorId != null && Object.hasOwnProperty.call(m, "sectorId")) {
                d.sectorId = m.sectorId;
            }
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.serverTime = typeof m.serverTime === "number" ? BigInt(m.serverTime) : $util.Long.fromBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0, false).toBigInt();
                else if (typeof m.serverTime === "number")
                    d.serverTime = o.longs === String ? String(m.serverTime) : m.serverTime;
                else
                    d.serverTime = o.longs === String ? $util.Long.prototype.toString.call(m.serverTime) : o.longs === Number ? new $util.LongBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0).toNumber() : m.serverTime;
            }
            return d;
        };

        /**
         * Converts this PlayerLoginResp to JSON.
         * @function toJSON
         * @memberof proto.PlayerLoginResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerLoginResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerLoginResp
         * @function getTypeUrl
         * @memberof proto.PlayerLoginResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerLoginResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerLoginResp";
        };

        return PlayerLoginResp;
    })();

    proto.GameTimeSyncPush = (function() {

        /**
         * Properties of a GameTimeSyncPush.
         * @memberof proto
         * @interface IGameTimeSyncPush
         * @property {number|Long|null} [serverTime] GameTimeSyncPush serverTime
         */

        /**
         * Constructs a new GameTimeSyncPush.
         * @memberof proto
         * @classdesc Represents a GameTimeSyncPush.
         * @implements IGameTimeSyncPush
         * @constructor
         * @param {proto.IGameTimeSyncPush=} [p] Properties to set
         */
        function GameTimeSyncPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * GameTimeSyncPush serverTime.
         * @member {number|Long} serverTime
         * @memberof proto.GameTimeSyncPush
         * @instance
         */
        GameTimeSyncPush.prototype.serverTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new GameTimeSyncPush instance using the specified properties.
         * @function create
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {proto.IGameTimeSyncPush=} [properties] Properties to set
         * @returns {proto.GameTimeSyncPush} GameTimeSyncPush instance
         */
        GameTimeSyncPush.create = function create(properties) {
            return new GameTimeSyncPush(properties);
        };

        /**
         * Encodes the specified GameTimeSyncPush message. Does not implicitly {@link proto.GameTimeSyncPush.verify|verify} messages.
         * @function encode
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {proto.IGameTimeSyncPush} m GameTimeSyncPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GameTimeSyncPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime"))
                w.uint32(8).int64(m.serverTime);
            return w;
        };

        /**
         * Encodes the specified GameTimeSyncPush message, length delimited. Does not implicitly {@link proto.GameTimeSyncPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {proto.IGameTimeSyncPush} message GameTimeSyncPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GameTimeSyncPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a GameTimeSyncPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.GameTimeSyncPush} GameTimeSyncPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GameTimeSyncPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.GameTimeSyncPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.serverTime = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a GameTimeSyncPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.GameTimeSyncPush} GameTimeSyncPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GameTimeSyncPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GameTimeSyncPush message.
         * @function verify
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GameTimeSyncPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (!$util.isInteger(m.serverTime) && !(m.serverTime && $util.isInteger(m.serverTime.low) && $util.isInteger(m.serverTime.high)))
                    return "serverTime: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a GameTimeSyncPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.GameTimeSyncPush} GameTimeSyncPush
         */
        GameTimeSyncPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.GameTimeSyncPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.GameTimeSyncPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.GameTimeSyncPush();
            if (d.serverTime != null) {
                if ($util.Long)
                    m.serverTime = $util.Long.fromValue(d.serverTime, false);
                else if (typeof d.serverTime === "string")
                    m.serverTime = parseInt(d.serverTime, 10);
                else if (typeof d.serverTime === "number")
                    m.serverTime = d.serverTime;
                else if (typeof d.serverTime === "object")
                    m.serverTime = new $util.LongBits(d.serverTime.low >>> 0, d.serverTime.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a GameTimeSyncPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {proto.GameTimeSyncPush} m GameTimeSyncPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GameTimeSyncPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.serverTime = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.serverTime = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.serverTime = typeof m.serverTime === "number" ? BigInt(m.serverTime) : $util.Long.fromBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0, false).toBigInt();
                else if (typeof m.serverTime === "number")
                    d.serverTime = o.longs === String ? String(m.serverTime) : m.serverTime;
                else
                    d.serverTime = o.longs === String ? $util.Long.prototype.toString.call(m.serverTime) : o.longs === Number ? new $util.LongBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0).toNumber() : m.serverTime;
            }
            return d;
        };

        /**
         * Converts this GameTimeSyncPush to JSON.
         * @function toJSON
         * @memberof proto.GameTimeSyncPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GameTimeSyncPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GameTimeSyncPush
         * @function getTypeUrl
         * @memberof proto.GameTimeSyncPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GameTimeSyncPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.GameTimeSyncPush";
        };

        return GameTimeSyncPush;
    })();

    proto.AccountFailPush = (function() {

        /**
         * Properties of an AccountFailPush.
         * @memberof proto
         * @interface IAccountFailPush
         * @property {proto.ErrorCode|null} [code] AccountFailPush code
         * @property {string|null} [message] AccountFailPush message
         */

        /**
         * Constructs a new AccountFailPush.
         * @memberof proto
         * @classdesc Represents an AccountFailPush.
         * @implements IAccountFailPush
         * @constructor
         * @param {proto.IAccountFailPush=} [p] Properties to set
         */
        function AccountFailPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * AccountFailPush code.
         * @member {proto.ErrorCode} code
         * @memberof proto.AccountFailPush
         * @instance
         */
        AccountFailPush.prototype.code = 0;

        /**
         * AccountFailPush message.
         * @member {string} message
         * @memberof proto.AccountFailPush
         * @instance
         */
        AccountFailPush.prototype.message = "";

        /**
         * Creates a new AccountFailPush instance using the specified properties.
         * @function create
         * @memberof proto.AccountFailPush
         * @static
         * @param {proto.IAccountFailPush=} [properties] Properties to set
         * @returns {proto.AccountFailPush} AccountFailPush instance
         */
        AccountFailPush.create = function create(properties) {
            return new AccountFailPush(properties);
        };

        /**
         * Encodes the specified AccountFailPush message. Does not implicitly {@link proto.AccountFailPush.verify|verify} messages.
         * @function encode
         * @memberof proto.AccountFailPush
         * @static
         * @param {proto.IAccountFailPush} m AccountFailPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountFailPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.message != null && Object.hasOwnProperty.call(m, "message"))
                w.uint32(18).string(m.message);
            return w;
        };

        /**
         * Encodes the specified AccountFailPush message, length delimited. Does not implicitly {@link proto.AccountFailPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.AccountFailPush
         * @static
         * @param {proto.IAccountFailPush} message AccountFailPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountFailPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes an AccountFailPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.AccountFailPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.AccountFailPush} AccountFailPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountFailPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.AccountFailPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.message = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes an AccountFailPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.AccountFailPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.AccountFailPush} AccountFailPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountFailPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an AccountFailPush message.
         * @function verify
         * @memberof proto.AccountFailPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        AccountFailPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                if (!$util.isString(m.message))
                    return "message: string expected";
            }
            return null;
        };

        /**
         * Creates an AccountFailPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.AccountFailPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.AccountFailPush} AccountFailPush
         */
        AccountFailPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.AccountFailPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.AccountFailPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.AccountFailPush();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.message != null) {
                m.message = String(d.message);
            }
            return m;
        };

        /**
         * Creates a plain object from an AccountFailPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.AccountFailPush
         * @static
         * @param {proto.AccountFailPush} m AccountFailPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        AccountFailPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.message = "";
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                d.message = m.message;
            }
            return d;
        };

        /**
         * Converts this AccountFailPush to JSON.
         * @function toJSON
         * @memberof proto.AccountFailPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        AccountFailPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for AccountFailPush
         * @function getTypeUrl
         * @memberof proto.AccountFailPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        AccountFailPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.AccountFailPush";
        };

        return AccountFailPush;
    })();

    proto.AccountLogoutPush = (function() {

        /**
         * Properties of an AccountLogoutPush.
         * @memberof proto
         * @interface IAccountLogoutPush
         * @property {proto.LogoutReason|null} [reason] AccountLogoutPush reason
         * @property {string|null} [message] AccountLogoutPush message
         */

        /**
         * Constructs a new AccountLogoutPush.
         * @memberof proto
         * @classdesc Represents an AccountLogoutPush.
         * @implements IAccountLogoutPush
         * @constructor
         * @param {proto.IAccountLogoutPush=} [p] Properties to set
         */
        function AccountLogoutPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * AccountLogoutPush reason.
         * @member {proto.LogoutReason} reason
         * @memberof proto.AccountLogoutPush
         * @instance
         */
        AccountLogoutPush.prototype.reason = 0;

        /**
         * AccountLogoutPush message.
         * @member {string} message
         * @memberof proto.AccountLogoutPush
         * @instance
         */
        AccountLogoutPush.prototype.message = "";

        /**
         * Creates a new AccountLogoutPush instance using the specified properties.
         * @function create
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {proto.IAccountLogoutPush=} [properties] Properties to set
         * @returns {proto.AccountLogoutPush} AccountLogoutPush instance
         */
        AccountLogoutPush.create = function create(properties) {
            return new AccountLogoutPush(properties);
        };

        /**
         * Encodes the specified AccountLogoutPush message. Does not implicitly {@link proto.AccountLogoutPush.verify|verify} messages.
         * @function encode
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {proto.IAccountLogoutPush} m AccountLogoutPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLogoutPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason"))
                w.uint32(8).int32(m.reason);
            if (m.message != null && Object.hasOwnProperty.call(m, "message"))
                w.uint32(18).string(m.message);
            return w;
        };

        /**
         * Encodes the specified AccountLogoutPush message, length delimited. Does not implicitly {@link proto.AccountLogoutPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {proto.IAccountLogoutPush} message AccountLogoutPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AccountLogoutPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes an AccountLogoutPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.AccountLogoutPush} AccountLogoutPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLogoutPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.AccountLogoutPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.reason = r.int32();
                        break;
                    }
                case 2: {
                        m.message = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes an AccountLogoutPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.AccountLogoutPush} AccountLogoutPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AccountLogoutPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an AccountLogoutPush message.
         * @function verify
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        AccountLogoutPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                switch (m.reason) {
                default:
                    return "reason: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                    break;
                }
            }
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                if (!$util.isString(m.message))
                    return "message: string expected";
            }
            return null;
        };

        /**
         * Creates an AccountLogoutPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.AccountLogoutPush} AccountLogoutPush
         */
        AccountLogoutPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.AccountLogoutPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.AccountLogoutPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.AccountLogoutPush();
            switch (d.reason) {
            default:
                if (typeof d.reason === "number") {
                    m.reason = d.reason;
                    break;
                }
                break;
            case "LogoutNormal":
            case 0:
                m.reason = 0;
                break;
            case "LogoutOtherLogin":
            case 1:
                m.reason = 1;
                break;
            case "LogoutServerShutdown":
            case 2:
                m.reason = 2;
                break;
            case "LogoutTimeout":
            case 3:
                m.reason = 3;
                break;
            }
            if (d.message != null) {
                m.message = String(d.message);
            }
            return m;
        };

        /**
         * Creates a plain object from an AccountLogoutPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {proto.AccountLogoutPush} m AccountLogoutPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        AccountLogoutPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.reason = o.enums === String ? "LogoutNormal" : 0;
                d.message = "";
            }
            if (m.reason != null && Object.hasOwnProperty.call(m, "reason")) {
                d.reason = o.enums === String ? $root.proto.LogoutReason[m.reason] === undefined ? m.reason : $root.proto.LogoutReason[m.reason] : m.reason;
            }
            if (m.message != null && Object.hasOwnProperty.call(m, "message")) {
                d.message = m.message;
            }
            return d;
        };

        /**
         * Converts this AccountLogoutPush to JSON.
         * @function toJSON
         * @memberof proto.AccountLogoutPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        AccountLogoutPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for AccountLogoutPush
         * @function getTypeUrl
         * @memberof proto.AccountLogoutPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        AccountLogoutPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.AccountLogoutPush";
        };

        return AccountLogoutPush;
    })();

    proto.PlayerLoginFinishPush = (function() {

        /**
         * Properties of a PlayerLoginFinishPush.
         * @memberof proto
         * @interface IPlayerLoginFinishPush
         * @property {number|Long|null} [playerId] PlayerLoginFinishPush playerId
         * @property {boolean|null} [inRoom] PlayerLoginFinishPush inRoom
         * @property {number|Long|null} [roomId] PlayerLoginFinishPush roomId
         */

        /**
         * Constructs a new PlayerLoginFinishPush.
         * @memberof proto
         * @classdesc Represents a PlayerLoginFinishPush.
         * @implements IPlayerLoginFinishPush
         * @constructor
         * @param {proto.IPlayerLoginFinishPush=} [p] Properties to set
         */
        function PlayerLoginFinishPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerLoginFinishPush playerId.
         * @member {number|Long} playerId
         * @memberof proto.PlayerLoginFinishPush
         * @instance
         */
        PlayerLoginFinishPush.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * PlayerLoginFinishPush inRoom.
         * @member {boolean} inRoom
         * @memberof proto.PlayerLoginFinishPush
         * @instance
         */
        PlayerLoginFinishPush.prototype.inRoom = false;

        /**
         * PlayerLoginFinishPush roomId.
         * @member {number|Long} roomId
         * @memberof proto.PlayerLoginFinishPush
         * @instance
         */
        PlayerLoginFinishPush.prototype.roomId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new PlayerLoginFinishPush instance using the specified properties.
         * @function create
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {proto.IPlayerLoginFinishPush=} [properties] Properties to set
         * @returns {proto.PlayerLoginFinishPush} PlayerLoginFinishPush instance
         */
        PlayerLoginFinishPush.create = function create(properties) {
            return new PlayerLoginFinishPush(properties);
        };

        /**
         * Encodes the specified PlayerLoginFinishPush message. Does not implicitly {@link proto.PlayerLoginFinishPush.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {proto.IPlayerLoginFinishPush} m PlayerLoginFinishPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginFinishPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(8).int64(m.playerId);
            if (m.inRoom != null && Object.hasOwnProperty.call(m, "inRoom"))
                w.uint32(16).bool(m.inRoom);
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId"))
                w.uint32(24).int64(m.roomId);
            return w;
        };

        /**
         * Encodes the specified PlayerLoginFinishPush message, length delimited. Does not implicitly {@link proto.PlayerLoginFinishPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {proto.IPlayerLoginFinishPush} message PlayerLoginFinishPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerLoginFinishPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerLoginFinishPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerLoginFinishPush} PlayerLoginFinishPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginFinishPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerLoginFinishPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.playerId = r.int64();
                        break;
                    }
                case 2: {
                        m.inRoom = r.bool();
                        break;
                    }
                case 3: {
                        m.roomId = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerLoginFinishPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerLoginFinishPush} PlayerLoginFinishPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerLoginFinishPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerLoginFinishPush message.
         * @function verify
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerLoginFinishPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.inRoom != null && Object.hasOwnProperty.call(m, "inRoom")) {
                if (typeof m.inRoom !== "boolean")
                    return "inRoom: boolean expected";
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (!$util.isInteger(m.roomId) && !(m.roomId && $util.isInteger(m.roomId.low) && $util.isInteger(m.roomId.high)))
                    return "roomId: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a PlayerLoginFinishPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerLoginFinishPush} PlayerLoginFinishPush
         */
        PlayerLoginFinishPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerLoginFinishPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerLoginFinishPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerLoginFinishPush();
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.inRoom != null) {
                m.inRoom = Boolean(d.inRoom);
            }
            if (d.roomId != null) {
                if ($util.Long)
                    m.roomId = $util.Long.fromValue(d.roomId, false);
                else if (typeof d.roomId === "string")
                    m.roomId = parseInt(d.roomId, 10);
                else if (typeof d.roomId === "number")
                    m.roomId = d.roomId;
                else if (typeof d.roomId === "object")
                    m.roomId = new $util.LongBits(d.roomId.low >>> 0, d.roomId.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerLoginFinishPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {proto.PlayerLoginFinishPush} m PlayerLoginFinishPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerLoginFinishPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.inRoom = false;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.roomId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.roomId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.inRoom != null && Object.hasOwnProperty.call(m, "inRoom")) {
                d.inRoom = m.inRoom;
            }
            if (m.roomId != null && Object.hasOwnProperty.call(m, "roomId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.roomId = typeof m.roomId === "number" ? BigInt(m.roomId) : $util.Long.fromBits(m.roomId.low >>> 0, m.roomId.high >>> 0, false).toBigInt();
                else if (typeof m.roomId === "number")
                    d.roomId = o.longs === String ? String(m.roomId) : m.roomId;
                else
                    d.roomId = o.longs === String ? $util.Long.prototype.toString.call(m.roomId) : o.longs === Number ? new $util.LongBits(m.roomId.low >>> 0, m.roomId.high >>> 0).toNumber() : m.roomId;
            }
            return d;
        };

        /**
         * Converts this PlayerLoginFinishPush to JSON.
         * @function toJSON
         * @memberof proto.PlayerLoginFinishPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerLoginFinishPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerLoginFinishPush
         * @function getTypeUrl
         * @memberof proto.PlayerLoginFinishPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerLoginFinishPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerLoginFinishPush";
        };

        return PlayerLoginFinishPush;
    })();

    proto.PlayerDayChangedPush = (function() {

        /**
         * Properties of a PlayerDayChangedPush.
         * @memberof proto
         * @interface IPlayerDayChangedPush
         * @property {number|Long|null} [serverTime] PlayerDayChangedPush serverTime
         * @property {proto.IPlayerBrief|null} [player] PlayerDayChangedPush player
         */

        /**
         * Constructs a new PlayerDayChangedPush.
         * @memberof proto
         * @classdesc Represents a PlayerDayChangedPush.
         * @implements IPlayerDayChangedPush
         * @constructor
         * @param {proto.IPlayerDayChangedPush=} [p] Properties to set
         */
        function PlayerDayChangedPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerDayChangedPush serverTime.
         * @member {number|Long} serverTime
         * @memberof proto.PlayerDayChangedPush
         * @instance
         */
        PlayerDayChangedPush.prototype.serverTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * PlayerDayChangedPush player.
         * @member {proto.IPlayerBrief|null|undefined} player
         * @memberof proto.PlayerDayChangedPush
         * @instance
         */
        PlayerDayChangedPush.prototype.player = null;

        /**
         * Creates a new PlayerDayChangedPush instance using the specified properties.
         * @function create
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {proto.IPlayerDayChangedPush=} [properties] Properties to set
         * @returns {proto.PlayerDayChangedPush} PlayerDayChangedPush instance
         */
        PlayerDayChangedPush.create = function create(properties) {
            return new PlayerDayChangedPush(properties);
        };

        /**
         * Encodes the specified PlayerDayChangedPush message. Does not implicitly {@link proto.PlayerDayChangedPush.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {proto.IPlayerDayChangedPush} m PlayerDayChangedPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerDayChangedPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime"))
                w.uint32(8).int64(m.serverTime);
            if (m.player != null && Object.hasOwnProperty.call(m, "player"))
                $root.proto.PlayerBrief.encode(m.player, w.uint32(18).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified PlayerDayChangedPush message, length delimited. Does not implicitly {@link proto.PlayerDayChangedPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {proto.IPlayerDayChangedPush} message PlayerDayChangedPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerDayChangedPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerDayChangedPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerDayChangedPush} PlayerDayChangedPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerDayChangedPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerDayChangedPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.serverTime = r.int64();
                        break;
                    }
                case 2: {
                        m.player = $root.proto.PlayerBrief.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerDayChangedPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerDayChangedPush} PlayerDayChangedPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerDayChangedPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerDayChangedPush message.
         * @function verify
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerDayChangedPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (!$util.isInteger(m.serverTime) && !(m.serverTime && $util.isInteger(m.serverTime.low) && $util.isInteger(m.serverTime.high)))
                    return "serverTime: integer|Long expected";
            }
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                {
                    var e = $root.proto.PlayerBrief.verify(m.player, n + 1);
                    if (e)
                        return "player." + e;
                }
            }
            return null;
        };

        /**
         * Creates a PlayerDayChangedPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerDayChangedPush} PlayerDayChangedPush
         */
        PlayerDayChangedPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerDayChangedPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerDayChangedPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerDayChangedPush();
            if (d.serverTime != null) {
                if ($util.Long)
                    m.serverTime = $util.Long.fromValue(d.serverTime, false);
                else if (typeof d.serverTime === "string")
                    m.serverTime = parseInt(d.serverTime, 10);
                else if (typeof d.serverTime === "number")
                    m.serverTime = d.serverTime;
                else if (typeof d.serverTime === "object")
                    m.serverTime = new $util.LongBits(d.serverTime.low >>> 0, d.serverTime.high >>> 0).toNumber();
            }
            if (d.player != null) {
                if (!$util.isObject(d.player))
                    throw TypeError(".proto.PlayerDayChangedPush.player: object expected");
                m.player = $root.proto.PlayerBrief.fromObject(d.player, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerDayChangedPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {proto.PlayerDayChangedPush} m PlayerDayChangedPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerDayChangedPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.serverTime = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.serverTime = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.player = null;
            }
            if (m.serverTime != null && Object.hasOwnProperty.call(m, "serverTime")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.serverTime = typeof m.serverTime === "number" ? BigInt(m.serverTime) : $util.Long.fromBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0, false).toBigInt();
                else if (typeof m.serverTime === "number")
                    d.serverTime = o.longs === String ? String(m.serverTime) : m.serverTime;
                else
                    d.serverTime = o.longs === String ? $util.Long.prototype.toString.call(m.serverTime) : o.longs === Number ? new $util.LongBits(m.serverTime.low >>> 0, m.serverTime.high >>> 0).toNumber() : m.serverTime;
            }
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                d.player = $root.proto.PlayerBrief.toObject(m.player, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this PlayerDayChangedPush to JSON.
         * @function toJSON
         * @memberof proto.PlayerDayChangedPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerDayChangedPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerDayChangedPush
         * @function getTypeUrl
         * @memberof proto.PlayerDayChangedPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerDayChangedPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerDayChangedPush";
        };

        return PlayerDayChangedPush;
    })();

    proto.PlayerInfoPush = (function() {

        /**
         * Properties of a PlayerInfoPush.
         * @memberof proto
         * @interface IPlayerInfoPush
         * @property {proto.IPlayerBrief|null} [player] PlayerInfoPush player
         */

        /**
         * Constructs a new PlayerInfoPush.
         * @memberof proto
         * @classdesc Represents a PlayerInfoPush.
         * @implements IPlayerInfoPush
         * @constructor
         * @param {proto.IPlayerInfoPush=} [p] Properties to set
         */
        function PlayerInfoPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * PlayerInfoPush player.
         * @member {proto.IPlayerBrief|null|undefined} player
         * @memberof proto.PlayerInfoPush
         * @instance
         */
        PlayerInfoPush.prototype.player = null;

        /**
         * Creates a new PlayerInfoPush instance using the specified properties.
         * @function create
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {proto.IPlayerInfoPush=} [properties] Properties to set
         * @returns {proto.PlayerInfoPush} PlayerInfoPush instance
         */
        PlayerInfoPush.create = function create(properties) {
            return new PlayerInfoPush(properties);
        };

        /**
         * Encodes the specified PlayerInfoPush message. Does not implicitly {@link proto.PlayerInfoPush.verify|verify} messages.
         * @function encode
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {proto.IPlayerInfoPush} m PlayerInfoPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerInfoPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.player != null && Object.hasOwnProperty.call(m, "player"))
                $root.proto.PlayerBrief.encode(m.player, w.uint32(10).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified PlayerInfoPush message, length delimited. Does not implicitly {@link proto.PlayerInfoPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {proto.IPlayerInfoPush} message PlayerInfoPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PlayerInfoPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a PlayerInfoPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.PlayerInfoPush} PlayerInfoPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerInfoPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.PlayerInfoPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.player = $root.proto.PlayerBrief.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a PlayerInfoPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.PlayerInfoPush} PlayerInfoPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PlayerInfoPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a PlayerInfoPush message.
         * @function verify
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PlayerInfoPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                {
                    var e = $root.proto.PlayerBrief.verify(m.player, n + 1);
                    if (e)
                        return "player." + e;
                }
            }
            return null;
        };

        /**
         * Creates a PlayerInfoPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.PlayerInfoPush} PlayerInfoPush
         */
        PlayerInfoPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.PlayerInfoPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.PlayerInfoPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.PlayerInfoPush();
            if (d.player != null) {
                if (!$util.isObject(d.player))
                    throw TypeError(".proto.PlayerInfoPush.player: object expected");
                m.player = $root.proto.PlayerBrief.fromObject(d.player, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from a PlayerInfoPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {proto.PlayerInfoPush} m PlayerInfoPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PlayerInfoPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.player = null;
            }
            if (m.player != null && Object.hasOwnProperty.call(m, "player")) {
                d.player = $root.proto.PlayerBrief.toObject(m.player, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this PlayerInfoPush to JSON.
         * @function toJSON
         * @memberof proto.PlayerInfoPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PlayerInfoPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for PlayerInfoPush
         * @function getTypeUrl
         * @memberof proto.PlayerInfoPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        PlayerInfoPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.PlayerInfoPush";
        };

        return PlayerInfoPush;
    })();

    /**
     * LogoutReason enum.
     * @name proto.LogoutReason
     * @enum {number}
     * @property {number} LogoutNormal=0 LogoutNormal value
     * @property {number} LogoutOtherLogin=1 LogoutOtherLogin value
     * @property {number} LogoutServerShutdown=2 LogoutServerShutdown value
     * @property {number} LogoutTimeout=3 LogoutTimeout value
     */
    proto.LogoutReason = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "LogoutNormal"] = 0;
        values[valuesById[1] = "LogoutOtherLogin"] = 1;
        values[valuesById[2] = "LogoutServerShutdown"] = 2;
        values[valuesById[3] = "LogoutTimeout"] = 3;
        return values;
    })();

    proto.RankListReq = (function() {

        /**
         * Properties of a RankListReq.
         * @memberof proto
         * @interface IRankListReq
         * @property {number|null} [topN] RankListReq topN
         * @property {proto.RankType|null} [rankType] RankListReq rankType
         */

        /**
         * Constructs a new RankListReq.
         * @memberof proto
         * @classdesc Represents a RankListReq.
         * @implements IRankListReq
         * @constructor
         * @param {proto.IRankListReq=} [p] Properties to set
         */
        function RankListReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * RankListReq topN.
         * @member {number} topN
         * @memberof proto.RankListReq
         * @instance
         */
        RankListReq.prototype.topN = 0;

        /**
         * RankListReq rankType.
         * @member {proto.RankType} rankType
         * @memberof proto.RankListReq
         * @instance
         */
        RankListReq.prototype.rankType = 0;

        /**
         * Creates a new RankListReq instance using the specified properties.
         * @function create
         * @memberof proto.RankListReq
         * @static
         * @param {proto.IRankListReq=} [properties] Properties to set
         * @returns {proto.RankListReq} RankListReq instance
         */
        RankListReq.create = function create(properties) {
            return new RankListReq(properties);
        };

        /**
         * Encodes the specified RankListReq message. Does not implicitly {@link proto.RankListReq.verify|verify} messages.
         * @function encode
         * @memberof proto.RankListReq
         * @static
         * @param {proto.IRankListReq} m RankListReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankListReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.topN != null && Object.hasOwnProperty.call(m, "topN"))
                w.uint32(8).int32(m.topN);
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType"))
                w.uint32(16).int32(m.rankType);
            return w;
        };

        /**
         * Encodes the specified RankListReq message, length delimited. Does not implicitly {@link proto.RankListReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.RankListReq
         * @static
         * @param {proto.IRankListReq} message RankListReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankListReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a RankListReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.RankListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.RankListReq} RankListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankListReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.RankListReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.topN = r.int32();
                        break;
                    }
                case 2: {
                        m.rankType = r.int32();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a RankListReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.RankListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.RankListReq} RankListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankListReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a RankListReq message.
         * @function verify
         * @memberof proto.RankListReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        RankListReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.topN != null && Object.hasOwnProperty.call(m, "topN")) {
                if (!$util.isInteger(m.topN))
                    return "topN: integer expected";
            }
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType")) {
                switch (m.rankType) {
                default:
                    return "rankType: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            return null;
        };

        /**
         * Creates a RankListReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.RankListReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.RankListReq} RankListReq
         */
        RankListReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.RankListReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.RankListReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.RankListReq();
            if (d.topN != null) {
                m.topN = d.topN | 0;
            }
            switch (d.rankType) {
            default:
                if (typeof d.rankType === "number") {
                    m.rankType = d.rankType;
                    break;
                }
                break;
            case "RankUnknown":
            case 0:
                m.rankType = 0;
                break;
            case "RankScore":
            case 1:
                m.rankType = 1;
                break;
            case "RankBeans":
            case 2:
                m.rankType = 2;
                break;
            }
            return m;
        };

        /**
         * Creates a plain object from a RankListReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.RankListReq
         * @static
         * @param {proto.RankListReq} m RankListReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        RankListReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.topN = 0;
                d.rankType = o.enums === String ? "RankUnknown" : 0;
            }
            if (m.topN != null && Object.hasOwnProperty.call(m, "topN")) {
                d.topN = m.topN;
            }
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType")) {
                d.rankType = o.enums === String ? $root.proto.RankType[m.rankType] === undefined ? m.rankType : $root.proto.RankType[m.rankType] : m.rankType;
            }
            return d;
        };

        /**
         * Converts this RankListReq to JSON.
         * @function toJSON
         * @memberof proto.RankListReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        RankListReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for RankListReq
         * @function getTypeUrl
         * @memberof proto.RankListReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        RankListReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.RankListReq";
        };

        return RankListReq;
    })();

    proto.RankListResp = (function() {

        /**
         * Properties of a RankListResp.
         * @memberof proto
         * @interface IRankListResp
         * @property {proto.ErrorCode|null} [code] RankListResp code
         * @property {proto.RankType|null} [rankType] RankListResp rankType
         * @property {Array.<proto.IRankEntry>|null} [entries] RankListResp entries
         * @property {number|null} [myRank] RankListResp myRank
         * @property {number|Long|null} [myScore] RankListResp myScore
         */

        /**
         * Constructs a new RankListResp.
         * @memberof proto
         * @classdesc Represents a RankListResp.
         * @implements IRankListResp
         * @constructor
         * @param {proto.IRankListResp=} [p] Properties to set
         */
        function RankListResp(p) {
            this.entries = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * RankListResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.RankListResp
         * @instance
         */
        RankListResp.prototype.code = 0;

        /**
         * RankListResp rankType.
         * @member {proto.RankType} rankType
         * @memberof proto.RankListResp
         * @instance
         */
        RankListResp.prototype.rankType = 0;

        /**
         * RankListResp entries.
         * @member {Array.<proto.IRankEntry>} entries
         * @memberof proto.RankListResp
         * @instance
         */
        RankListResp.prototype.entries = $util.emptyArray;

        /**
         * RankListResp myRank.
         * @member {number} myRank
         * @memberof proto.RankListResp
         * @instance
         */
        RankListResp.prototype.myRank = 0;

        /**
         * RankListResp myScore.
         * @member {number|Long} myScore
         * @memberof proto.RankListResp
         * @instance
         */
        RankListResp.prototype.myScore = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new RankListResp instance using the specified properties.
         * @function create
         * @memberof proto.RankListResp
         * @static
         * @param {proto.IRankListResp=} [properties] Properties to set
         * @returns {proto.RankListResp} RankListResp instance
         */
        RankListResp.create = function create(properties) {
            return new RankListResp(properties);
        };

        /**
         * Encodes the specified RankListResp message. Does not implicitly {@link proto.RankListResp.verify|verify} messages.
         * @function encode
         * @memberof proto.RankListResp
         * @static
         * @param {proto.IRankListResp} m RankListResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankListResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType"))
                w.uint32(16).int32(m.rankType);
            if (m.entries != null && m.entries.length) {
                for (var i = 0; i < m.entries.length; ++i)
                    $root.proto.RankEntry.encode(m.entries[i], w.uint32(26).fork(), q + 1).ldelim();
            }
            if (m.myRank != null && Object.hasOwnProperty.call(m, "myRank"))
                w.uint32(32).int32(m.myRank);
            if (m.myScore != null && Object.hasOwnProperty.call(m, "myScore"))
                w.uint32(40).int64(m.myScore);
            return w;
        };

        /**
         * Encodes the specified RankListResp message, length delimited. Does not implicitly {@link proto.RankListResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.RankListResp
         * @static
         * @param {proto.IRankListResp} message RankListResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankListResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a RankListResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.RankListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.RankListResp} RankListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankListResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.RankListResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.rankType = r.int32();
                        break;
                    }
                case 3: {
                        if (!(m.entries && m.entries.length))
                            m.entries = [];
                        m.entries.push($root.proto.RankEntry.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                case 4: {
                        m.myRank = r.int32();
                        break;
                    }
                case 5: {
                        m.myScore = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a RankListResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.RankListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.RankListResp} RankListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankListResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a RankListResp message.
         * @function verify
         * @memberof proto.RankListResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        RankListResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType")) {
                switch (m.rankType) {
                default:
                    return "rankType: enum value expected";
                case 0:
                case 1:
                case 2:
                    break;
                }
            }
            if (m.entries != null && Object.hasOwnProperty.call(m, "entries")) {
                if (!Array.isArray(m.entries))
                    return "entries: array expected";
                for (var i = 0; i < m.entries.length; ++i) {
                    {
                        var e = $root.proto.RankEntry.verify(m.entries[i], n + 1);
                        if (e)
                            return "entries." + e;
                    }
                }
            }
            if (m.myRank != null && Object.hasOwnProperty.call(m, "myRank")) {
                if (!$util.isInteger(m.myRank))
                    return "myRank: integer expected";
            }
            if (m.myScore != null && Object.hasOwnProperty.call(m, "myScore")) {
                if (!$util.isInteger(m.myScore) && !(m.myScore && $util.isInteger(m.myScore.low) && $util.isInteger(m.myScore.high)))
                    return "myScore: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a RankListResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.RankListResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.RankListResp} RankListResp
         */
        RankListResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.RankListResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.RankListResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.RankListResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            switch (d.rankType) {
            default:
                if (typeof d.rankType === "number") {
                    m.rankType = d.rankType;
                    break;
                }
                break;
            case "RankUnknown":
            case 0:
                m.rankType = 0;
                break;
            case "RankScore":
            case 1:
                m.rankType = 1;
                break;
            case "RankBeans":
            case 2:
                m.rankType = 2;
                break;
            }
            if (d.entries) {
                if (!Array.isArray(d.entries))
                    throw TypeError(".proto.RankListResp.entries: array expected");
                m.entries = [];
                for (var i = 0; i < d.entries.length; ++i) {
                    if (!$util.isObject(d.entries[i]))
                        throw TypeError(".proto.RankListResp.entries: object expected");
                    m.entries[i] = $root.proto.RankEntry.fromObject(d.entries[i], n + 1);
                }
            }
            if (d.myRank != null) {
                m.myRank = d.myRank | 0;
            }
            if (d.myScore != null) {
                if ($util.Long)
                    m.myScore = $util.Long.fromValue(d.myScore, false);
                else if (typeof d.myScore === "string")
                    m.myScore = parseInt(d.myScore, 10);
                else if (typeof d.myScore === "number")
                    m.myScore = d.myScore;
                else if (typeof d.myScore === "object")
                    m.myScore = new $util.LongBits(d.myScore.low >>> 0, d.myScore.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a RankListResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.RankListResp
         * @static
         * @param {proto.RankListResp} m RankListResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        RankListResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.entries = [];
            }
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.rankType = o.enums === String ? "RankUnknown" : 0;
                d.myRank = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.myScore = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.myScore = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.rankType != null && Object.hasOwnProperty.call(m, "rankType")) {
                d.rankType = o.enums === String ? $root.proto.RankType[m.rankType] === undefined ? m.rankType : $root.proto.RankType[m.rankType] : m.rankType;
            }
            if (m.entries && m.entries.length) {
                d.entries = [];
                for (var j = 0; j < m.entries.length; ++j) {
                    d.entries[j] = $root.proto.RankEntry.toObject(m.entries[j], o, q + 1);
                }
            }
            if (m.myRank != null && Object.hasOwnProperty.call(m, "myRank")) {
                d.myRank = m.myRank;
            }
            if (m.myScore != null && Object.hasOwnProperty.call(m, "myScore")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.myScore = typeof m.myScore === "number" ? BigInt(m.myScore) : $util.Long.fromBits(m.myScore.low >>> 0, m.myScore.high >>> 0, false).toBigInt();
                else if (typeof m.myScore === "number")
                    d.myScore = o.longs === String ? String(m.myScore) : m.myScore;
                else
                    d.myScore = o.longs === String ? $util.Long.prototype.toString.call(m.myScore) : o.longs === Number ? new $util.LongBits(m.myScore.low >>> 0, m.myScore.high >>> 0).toNumber() : m.myScore;
            }
            return d;
        };

        /**
         * Converts this RankListResp to JSON.
         * @function toJSON
         * @memberof proto.RankListResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        RankListResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for RankListResp
         * @function getTypeUrl
         * @memberof proto.RankListResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        RankListResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.RankListResp";
        };

        return RankListResp;
    })();

    /**
     * RankType enum.
     * @name proto.RankType
     * @enum {number}
     * @property {number} RankUnknown=0 RankUnknown value
     * @property {number} RankScore=1 RankScore value
     * @property {number} RankBeans=2 RankBeans value
     */
    proto.RankType = (function() {
        const valuesById = {}, values = Object.create(valuesById);
        values[valuesById[0] = "RankUnknown"] = 0;
        values[valuesById[1] = "RankScore"] = 1;
        values[valuesById[2] = "RankBeans"] = 2;
        return values;
    })();

    proto.RankEntry = (function() {

        /**
         * Properties of a RankEntry.
         * @memberof proto
         * @interface IRankEntry
         * @property {number|null} [rank] RankEntry rank
         * @property {number|Long|null} [playerId] RankEntry playerId
         * @property {string|null} [nickname] RankEntry nickname
         * @property {number|Long|null} [score] RankEntry score
         */

        /**
         * Constructs a new RankEntry.
         * @memberof proto
         * @classdesc Represents a RankEntry.
         * @implements IRankEntry
         * @constructor
         * @param {proto.IRankEntry=} [p] Properties to set
         */
        function RankEntry(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * RankEntry rank.
         * @member {number} rank
         * @memberof proto.RankEntry
         * @instance
         */
        RankEntry.prototype.rank = 0;

        /**
         * RankEntry playerId.
         * @member {number|Long} playerId
         * @memberof proto.RankEntry
         * @instance
         */
        RankEntry.prototype.playerId = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * RankEntry nickname.
         * @member {string} nickname
         * @memberof proto.RankEntry
         * @instance
         */
        RankEntry.prototype.nickname = "";

        /**
         * RankEntry score.
         * @member {number|Long} score
         * @memberof proto.RankEntry
         * @instance
         */
        RankEntry.prototype.score = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new RankEntry instance using the specified properties.
         * @function create
         * @memberof proto.RankEntry
         * @static
         * @param {proto.IRankEntry=} [properties] Properties to set
         * @returns {proto.RankEntry} RankEntry instance
         */
        RankEntry.create = function create(properties) {
            return new RankEntry(properties);
        };

        /**
         * Encodes the specified RankEntry message. Does not implicitly {@link proto.RankEntry.verify|verify} messages.
         * @function encode
         * @memberof proto.RankEntry
         * @static
         * @param {proto.IRankEntry} m RankEntry message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankEntry.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.rank != null && Object.hasOwnProperty.call(m, "rank"))
                w.uint32(8).int32(m.rank);
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId"))
                w.uint32(16).int64(m.playerId);
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname"))
                w.uint32(26).string(m.nickname);
            if (m.score != null && Object.hasOwnProperty.call(m, "score"))
                w.uint32(32).int64(m.score);
            return w;
        };

        /**
         * Encodes the specified RankEntry message, length delimited. Does not implicitly {@link proto.RankEntry.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.RankEntry
         * @static
         * @param {proto.IRankEntry} message RankEntry message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RankEntry.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a RankEntry message from the specified reader or buffer.
         * @function decode
         * @memberof proto.RankEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.RankEntry} RankEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankEntry.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.RankEntry();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.rank = r.int32();
                        break;
                    }
                case 2: {
                        m.playerId = r.int64();
                        break;
                    }
                case 3: {
                        m.nickname = r.string();
                        break;
                    }
                case 4: {
                        m.score = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a RankEntry message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.RankEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.RankEntry} RankEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RankEntry.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a RankEntry message.
         * @function verify
         * @memberof proto.RankEntry
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        RankEntry.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.rank != null && Object.hasOwnProperty.call(m, "rank")) {
                if (!$util.isInteger(m.rank))
                    return "rank: integer expected";
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (!$util.isInteger(m.playerId) && !(m.playerId && $util.isInteger(m.playerId.low) && $util.isInteger(m.playerId.high)))
                    return "playerId: integer|Long expected";
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                if (!$util.isString(m.nickname))
                    return "nickname: string expected";
            }
            if (m.score != null && Object.hasOwnProperty.call(m, "score")) {
                if (!$util.isInteger(m.score) && !(m.score && $util.isInteger(m.score.low) && $util.isInteger(m.score.high)))
                    return "score: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a RankEntry message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.RankEntry
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.RankEntry} RankEntry
         */
        RankEntry.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.RankEntry)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.RankEntry: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.RankEntry();
            if (d.rank != null) {
                m.rank = d.rank | 0;
            }
            if (d.playerId != null) {
                if ($util.Long)
                    m.playerId = $util.Long.fromValue(d.playerId, false);
                else if (typeof d.playerId === "string")
                    m.playerId = parseInt(d.playerId, 10);
                else if (typeof d.playerId === "number")
                    m.playerId = d.playerId;
                else if (typeof d.playerId === "object")
                    m.playerId = new $util.LongBits(d.playerId.low >>> 0, d.playerId.high >>> 0).toNumber();
            }
            if (d.nickname != null) {
                m.nickname = String(d.nickname);
            }
            if (d.score != null) {
                if ($util.Long)
                    m.score = $util.Long.fromValue(d.score, false);
                else if (typeof d.score === "string")
                    m.score = parseInt(d.score, 10);
                else if (typeof d.score === "number")
                    m.score = d.score;
                else if (typeof d.score === "object")
                    m.score = new $util.LongBits(d.score.low >>> 0, d.score.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a RankEntry message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.RankEntry
         * @static
         * @param {proto.RankEntry} m RankEntry
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        RankEntry.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.rank = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.playerId = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.playerId = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.nickname = "";
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.score = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.score = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.rank != null && Object.hasOwnProperty.call(m, "rank")) {
                d.rank = m.rank;
            }
            if (m.playerId != null && Object.hasOwnProperty.call(m, "playerId")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.playerId = typeof m.playerId === "number" ? BigInt(m.playerId) : $util.Long.fromBits(m.playerId.low >>> 0, m.playerId.high >>> 0, false).toBigInt();
                else if (typeof m.playerId === "number")
                    d.playerId = o.longs === String ? String(m.playerId) : m.playerId;
                else
                    d.playerId = o.longs === String ? $util.Long.prototype.toString.call(m.playerId) : o.longs === Number ? new $util.LongBits(m.playerId.low >>> 0, m.playerId.high >>> 0).toNumber() : m.playerId;
            }
            if (m.nickname != null && Object.hasOwnProperty.call(m, "nickname")) {
                d.nickname = m.nickname;
            }
            if (m.score != null && Object.hasOwnProperty.call(m, "score")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.score = typeof m.score === "number" ? BigInt(m.score) : $util.Long.fromBits(m.score.low >>> 0, m.score.high >>> 0, false).toBigInt();
                else if (typeof m.score === "number")
                    d.score = o.longs === String ? String(m.score) : m.score;
                else
                    d.score = o.longs === String ? $util.Long.prototype.toString.call(m.score) : o.longs === Number ? new $util.LongBits(m.score.low >>> 0, m.score.high >>> 0).toNumber() : m.score;
            }
            return d;
        };

        /**
         * Converts this RankEntry to JSON.
         * @function toJSON
         * @memberof proto.RankEntry
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        RankEntry.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for RankEntry
         * @function getTypeUrl
         * @memberof proto.RankEntry
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        RankEntry.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.RankEntry";
        };

        return RankEntry;
    })();

    proto.ShopListReq = (function() {

        /**
         * Properties of a ShopListReq.
         * @memberof proto
         * @interface IShopListReq
         */

        /**
         * Constructs a new ShopListReq.
         * @memberof proto
         * @classdesc Represents a ShopListReq.
         * @implements IShopListReq
         * @constructor
         * @param {proto.IShopListReq=} [p] Properties to set
         */
        function ShopListReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * Creates a new ShopListReq instance using the specified properties.
         * @function create
         * @memberof proto.ShopListReq
         * @static
         * @param {proto.IShopListReq=} [properties] Properties to set
         * @returns {proto.ShopListReq} ShopListReq instance
         */
        ShopListReq.create = function create(properties) {
            return new ShopListReq(properties);
        };

        /**
         * Encodes the specified ShopListReq message. Does not implicitly {@link proto.ShopListReq.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopListReq
         * @static
         * @param {proto.IShopListReq} m ShopListReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopListReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            return w;
        };

        /**
         * Encodes the specified ShopListReq message, length delimited. Does not implicitly {@link proto.ShopListReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopListReq
         * @static
         * @param {proto.IShopListReq} message ShopListReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopListReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopListReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopListReq} ShopListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopListReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopListReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopListReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopListReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopListReq} ShopListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopListReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopListReq message.
         * @function verify
         * @memberof proto.ShopListReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopListReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            return null;
        };

        /**
         * Creates a ShopListReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopListReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopListReq} ShopListReq
         */
        ShopListReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopListReq)
                return d;
            return new $root.proto.ShopListReq();
        };

        /**
         * Creates a plain object from a ShopListReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopListReq
         * @static
         * @param {proto.ShopListReq} m ShopListReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopListReq.toObject = function toObject() {
            return {};
        };

        /**
         * Converts this ShopListReq to JSON.
         * @function toJSON
         * @memberof proto.ShopListReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopListReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopListReq
         * @function getTypeUrl
         * @memberof proto.ShopListReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopListReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopListReq";
        };

        return ShopListReq;
    })();

    proto.ShopListResp = (function() {

        /**
         * Properties of a ShopListResp.
         * @memberof proto
         * @interface IShopListResp
         * @property {proto.ErrorCode|null} [code] ShopListResp code
         * @property {proto.IShopShelf|null} [shelf] ShopListResp shelf
         */

        /**
         * Constructs a new ShopListResp.
         * @memberof proto
         * @classdesc Represents a ShopListResp.
         * @implements IShopListResp
         * @constructor
         * @param {proto.IShopListResp=} [p] Properties to set
         */
        function ShopListResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopListResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.ShopListResp
         * @instance
         */
        ShopListResp.prototype.code = 0;

        /**
         * ShopListResp shelf.
         * @member {proto.IShopShelf|null|undefined} shelf
         * @memberof proto.ShopListResp
         * @instance
         */
        ShopListResp.prototype.shelf = null;

        /**
         * Creates a new ShopListResp instance using the specified properties.
         * @function create
         * @memberof proto.ShopListResp
         * @static
         * @param {proto.IShopListResp=} [properties] Properties to set
         * @returns {proto.ShopListResp} ShopListResp instance
         */
        ShopListResp.create = function create(properties) {
            return new ShopListResp(properties);
        };

        /**
         * Encodes the specified ShopListResp message. Does not implicitly {@link proto.ShopListResp.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopListResp
         * @static
         * @param {proto.IShopListResp} m ShopListResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopListResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf"))
                $root.proto.ShopShelf.encode(m.shelf, w.uint32(18).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified ShopListResp message, length delimited. Does not implicitly {@link proto.ShopListResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopListResp
         * @static
         * @param {proto.IShopListResp} message ShopListResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopListResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopListResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopListResp} ShopListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopListResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopListResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.shelf = $root.proto.ShopShelf.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopListResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopListResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopListResp} ShopListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopListResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopListResp message.
         * @function verify
         * @memberof proto.ShopListResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopListResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                {
                    var e = $root.proto.ShopShelf.verify(m.shelf, n + 1);
                    if (e)
                        return "shelf." + e;
                }
            }
            return null;
        };

        /**
         * Creates a ShopListResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopListResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopListResp} ShopListResp
         */
        ShopListResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopListResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopListResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopListResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.shelf != null) {
                if (!$util.isObject(d.shelf))
                    throw TypeError(".proto.ShopListResp.shelf: object expected");
                m.shelf = $root.proto.ShopShelf.fromObject(d.shelf, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopListResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopListResp
         * @static
         * @param {proto.ShopListResp} m ShopListResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopListResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.shelf = null;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                d.shelf = $root.proto.ShopShelf.toObject(m.shelf, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this ShopListResp to JSON.
         * @function toJSON
         * @memberof proto.ShopListResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopListResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopListResp
         * @function getTypeUrl
         * @memberof proto.ShopListResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopListResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopListResp";
        };

        return ShopListResp;
    })();

    proto.ShopBuyReq = (function() {

        /**
         * Properties of a ShopBuyReq.
         * @memberof proto
         * @interface IShopBuyReq
         * @property {number|null} [shopId] ShopBuyReq shopId
         * @property {string|null} [day] ShopBuyReq day
         * @property {number|null} [purchased] ShopBuyReq purchased
         * @property {number|null} [priceFen] ShopBuyReq priceFen
         * @property {number|Long|null} [beans] ShopBuyReq beans
         */

        /**
         * Constructs a new ShopBuyReq.
         * @memberof proto
         * @classdesc Represents a ShopBuyReq.
         * @implements IShopBuyReq
         * @constructor
         * @param {proto.IShopBuyReq=} [p] Properties to set
         */
        function ShopBuyReq(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopBuyReq shopId.
         * @member {number} shopId
         * @memberof proto.ShopBuyReq
         * @instance
         */
        ShopBuyReq.prototype.shopId = 0;

        /**
         * ShopBuyReq day.
         * @member {string} day
         * @memberof proto.ShopBuyReq
         * @instance
         */
        ShopBuyReq.prototype.day = "";

        /**
         * ShopBuyReq purchased.
         * @member {number} purchased
         * @memberof proto.ShopBuyReq
         * @instance
         */
        ShopBuyReq.prototype.purchased = 0;

        /**
         * ShopBuyReq priceFen.
         * @member {number} priceFen
         * @memberof proto.ShopBuyReq
         * @instance
         */
        ShopBuyReq.prototype.priceFen = 0;

        /**
         * ShopBuyReq beans.
         * @member {number|Long} beans
         * @memberof proto.ShopBuyReq
         * @instance
         */
        ShopBuyReq.prototype.beans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new ShopBuyReq instance using the specified properties.
         * @function create
         * @memberof proto.ShopBuyReq
         * @static
         * @param {proto.IShopBuyReq=} [properties] Properties to set
         * @returns {proto.ShopBuyReq} ShopBuyReq instance
         */
        ShopBuyReq.create = function create(properties) {
            return new ShopBuyReq(properties);
        };

        /**
         * Encodes the specified ShopBuyReq message. Does not implicitly {@link proto.ShopBuyReq.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopBuyReq
         * @static
         * @param {proto.IShopBuyReq} m ShopBuyReq message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopBuyReq.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId"))
                w.uint32(8).int32(m.shopId);
            if (m.day != null && Object.hasOwnProperty.call(m, "day"))
                w.uint32(18).string(m.day);
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased"))
                w.uint32(24).int32(m.purchased);
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen"))
                w.uint32(32).int32(m.priceFen);
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans"))
                w.uint32(40).int64(m.beans);
            return w;
        };

        /**
         * Encodes the specified ShopBuyReq message, length delimited. Does not implicitly {@link proto.ShopBuyReq.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopBuyReq
         * @static
         * @param {proto.IShopBuyReq} message ShopBuyReq message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopBuyReq.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopBuyReq message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopBuyReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopBuyReq} ShopBuyReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopBuyReq.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopBuyReq();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.shopId = r.int32();
                        break;
                    }
                case 2: {
                        m.day = r.string();
                        break;
                    }
                case 3: {
                        m.purchased = r.int32();
                        break;
                    }
                case 4: {
                        m.priceFen = r.int32();
                        break;
                    }
                case 5: {
                        m.beans = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopBuyReq message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopBuyReq
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopBuyReq} ShopBuyReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopBuyReq.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopBuyReq message.
         * @function verify
         * @memberof proto.ShopBuyReq
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopBuyReq.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId")) {
                if (!$util.isInteger(m.shopId))
                    return "shopId: integer expected";
            }
            if (m.day != null && Object.hasOwnProperty.call(m, "day")) {
                if (!$util.isString(m.day))
                    return "day: string expected";
            }
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased")) {
                if (!$util.isInteger(m.purchased))
                    return "purchased: integer expected";
            }
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen")) {
                if (!$util.isInteger(m.priceFen))
                    return "priceFen: integer expected";
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (!$util.isInteger(m.beans) && !(m.beans && $util.isInteger(m.beans.low) && $util.isInteger(m.beans.high)))
                    return "beans: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a ShopBuyReq message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopBuyReq
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopBuyReq} ShopBuyReq
         */
        ShopBuyReq.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopBuyReq)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopBuyReq: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopBuyReq();
            if (d.shopId != null) {
                m.shopId = d.shopId | 0;
            }
            if (d.day != null) {
                m.day = String(d.day);
            }
            if (d.purchased != null) {
                m.purchased = d.purchased | 0;
            }
            if (d.priceFen != null) {
                m.priceFen = d.priceFen | 0;
            }
            if (d.beans != null) {
                if ($util.Long)
                    m.beans = $util.Long.fromValue(d.beans, false);
                else if (typeof d.beans === "string")
                    m.beans = parseInt(d.beans, 10);
                else if (typeof d.beans === "number")
                    m.beans = d.beans;
                else if (typeof d.beans === "object")
                    m.beans = new $util.LongBits(d.beans.low >>> 0, d.beans.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopBuyReq message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopBuyReq
         * @static
         * @param {proto.ShopBuyReq} m ShopBuyReq
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopBuyReq.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.shopId = 0;
                d.day = "";
                d.purchased = 0;
                d.priceFen = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.beans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.beans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId")) {
                d.shopId = m.shopId;
            }
            if (m.day != null && Object.hasOwnProperty.call(m, "day")) {
                d.day = m.day;
            }
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased")) {
                d.purchased = m.purchased;
            }
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen")) {
                d.priceFen = m.priceFen;
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.beans = typeof m.beans === "number" ? BigInt(m.beans) : $util.Long.fromBits(m.beans.low >>> 0, m.beans.high >>> 0, false).toBigInt();
                else if (typeof m.beans === "number")
                    d.beans = o.longs === String ? String(m.beans) : m.beans;
                else
                    d.beans = o.longs === String ? $util.Long.prototype.toString.call(m.beans) : o.longs === Number ? new $util.LongBits(m.beans.low >>> 0, m.beans.high >>> 0).toNumber() : m.beans;
            }
            return d;
        };

        /**
         * Converts this ShopBuyReq to JSON.
         * @function toJSON
         * @memberof proto.ShopBuyReq
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopBuyReq.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopBuyReq
         * @function getTypeUrl
         * @memberof proto.ShopBuyReq
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopBuyReq.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopBuyReq";
        };

        return ShopBuyReq;
    })();

    proto.ShopBuyResp = (function() {

        /**
         * Properties of a ShopBuyResp.
         * @memberof proto
         * @interface IShopBuyResp
         * @property {proto.ErrorCode|null} [code] ShopBuyResp code
         * @property {proto.IShopShelf|null} [shelf] ShopBuyResp shelf
         * @property {number|Long|null} [addedBeans] ShopBuyResp addedBeans
         */

        /**
         * Constructs a new ShopBuyResp.
         * @memberof proto
         * @classdesc Represents a ShopBuyResp.
         * @implements IShopBuyResp
         * @constructor
         * @param {proto.IShopBuyResp=} [p] Properties to set
         */
        function ShopBuyResp(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopBuyResp code.
         * @member {proto.ErrorCode} code
         * @memberof proto.ShopBuyResp
         * @instance
         */
        ShopBuyResp.prototype.code = 0;

        /**
         * ShopBuyResp shelf.
         * @member {proto.IShopShelf|null|undefined} shelf
         * @memberof proto.ShopBuyResp
         * @instance
         */
        ShopBuyResp.prototype.shelf = null;

        /**
         * ShopBuyResp addedBeans.
         * @member {number|Long} addedBeans
         * @memberof proto.ShopBuyResp
         * @instance
         */
        ShopBuyResp.prototype.addedBeans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new ShopBuyResp instance using the specified properties.
         * @function create
         * @memberof proto.ShopBuyResp
         * @static
         * @param {proto.IShopBuyResp=} [properties] Properties to set
         * @returns {proto.ShopBuyResp} ShopBuyResp instance
         */
        ShopBuyResp.create = function create(properties) {
            return new ShopBuyResp(properties);
        };

        /**
         * Encodes the specified ShopBuyResp message. Does not implicitly {@link proto.ShopBuyResp.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopBuyResp
         * @static
         * @param {proto.IShopBuyResp} m ShopBuyResp message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopBuyResp.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.code != null && Object.hasOwnProperty.call(m, "code"))
                w.uint32(8).int32(m.code);
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf"))
                $root.proto.ShopShelf.encode(m.shelf, w.uint32(18).fork(), q + 1).ldelim();
            if (m.addedBeans != null && Object.hasOwnProperty.call(m, "addedBeans"))
                w.uint32(24).int64(m.addedBeans);
            return w;
        };

        /**
         * Encodes the specified ShopBuyResp message, length delimited. Does not implicitly {@link proto.ShopBuyResp.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopBuyResp
         * @static
         * @param {proto.IShopBuyResp} message ShopBuyResp message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopBuyResp.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopBuyResp message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopBuyResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopBuyResp} ShopBuyResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopBuyResp.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopBuyResp();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.code = r.int32();
                        break;
                    }
                case 2: {
                        m.shelf = $root.proto.ShopShelf.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                case 3: {
                        m.addedBeans = r.int64();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopBuyResp message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopBuyResp
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopBuyResp} ShopBuyResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopBuyResp.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopBuyResp message.
         * @function verify
         * @memberof proto.ShopBuyResp
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopBuyResp.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                switch (m.code) {
                default:
                    return "code: enum value expected";
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 100:
                case 101:
                case 102:
                case 200:
                case 201:
                case 202:
                case 203:
                case 300:
                case 301:
                case 302:
                case 303:
                case 304:
                case 305:
                case 306:
                case 400:
                case 401:
                case 403:
                case 800:
                case 801:
                case 900:
                    break;
                }
            }
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                {
                    var e = $root.proto.ShopShelf.verify(m.shelf, n + 1);
                    if (e)
                        return "shelf." + e;
                }
            }
            if (m.addedBeans != null && Object.hasOwnProperty.call(m, "addedBeans")) {
                if (!$util.isInteger(m.addedBeans) && !(m.addedBeans && $util.isInteger(m.addedBeans.low) && $util.isInteger(m.addedBeans.high)))
                    return "addedBeans: integer|Long expected";
            }
            return null;
        };

        /**
         * Creates a ShopBuyResp message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopBuyResp
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopBuyResp} ShopBuyResp
         */
        ShopBuyResp.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopBuyResp)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopBuyResp: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopBuyResp();
            switch (d.code) {
            default:
                if (typeof d.code === "number") {
                    m.code = d.code;
                    break;
                }
                break;
            case "ErrOk":
            case 0:
                m.code = 0;
                break;
            case "ErrUnknown":
            case 1:
                m.code = 1;
                break;
            case "ErrInvalidParam":
            case 2:
                m.code = 2;
                break;
            case "ErrNotLoggedIn":
            case 3:
                m.code = 3;
                break;
            case "ErrServerBusy":
            case 4:
                m.code = 4;
                break;
            case "LoginAlreadyLogin":
            case 100:
                m.code = 100;
                break;
            case "LoginInvalidAccount":
            case 101:
                m.code = 101;
                break;
            case "LoginSectorNotFound":
            case 102:
                m.code = 102;
                break;
            case "BeanNotEnough":
            case 200:
                m.code = 200;
                break;
            case "MatchAlreadyInQueue":
            case 201:
                m.code = 201;
                break;
            case "MatchNotInQueue":
            case 202:
                m.code = 202;
                break;
            case "MatchAlreadyInRoom":
            case 203:
                m.code = 203;
                break;
            case "GomokuRoomNotFound":
            case 300:
                m.code = 300;
                break;
            case "GomokuNotYourTurn":
            case 301:
                m.code = 301;
                break;
            case "GomokuCellOccupied":
            case 302:
                m.code = 302;
                break;
            case "GomokuOutOfBounds":
            case 303:
                m.code = 303;
                break;
            case "GomokuAlreadyFinished":
            case 304:
                m.code = 304;
                break;
            case "GomokuDrawAlreadyPending":
            case 305:
                m.code = 305;
                break;
            case "GomokuDrawNoPending":
            case 306:
                m.code = 306;
                break;
            case "ChatEmptyContent":
            case 400:
                m.code = 400;
                break;
            case "ChatTooLong":
            case 401:
                m.code = 401;
                break;
            case "ChatNotInRoom":
            case 403:
                m.code = 403;
                break;
            case "ShopDailyLimit":
            case 800:
                m.code = 800;
                break;
            case "ShopOfferChanged":
            case 801:
                m.code = 801;
                break;
            case "GomokuReplayUnavailable":
            case 900:
                m.code = 900;
                break;
            }
            if (d.shelf != null) {
                if (!$util.isObject(d.shelf))
                    throw TypeError(".proto.ShopBuyResp.shelf: object expected");
                m.shelf = $root.proto.ShopShelf.fromObject(d.shelf, n + 1);
            }
            if (d.addedBeans != null) {
                if ($util.Long)
                    m.addedBeans = $util.Long.fromValue(d.addedBeans, false);
                else if (typeof d.addedBeans === "string")
                    m.addedBeans = parseInt(d.addedBeans, 10);
                else if (typeof d.addedBeans === "number")
                    m.addedBeans = d.addedBeans;
                else if (typeof d.addedBeans === "object")
                    m.addedBeans = new $util.LongBits(d.addedBeans.low >>> 0, d.addedBeans.high >>> 0).toNumber();
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopBuyResp message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopBuyResp
         * @static
         * @param {proto.ShopBuyResp} m ShopBuyResp
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopBuyResp.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.code = o.enums === String ? "ErrOk" : 0;
                d.shelf = null;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.addedBeans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.addedBeans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
            }
            if (m.code != null && Object.hasOwnProperty.call(m, "code")) {
                d.code = o.enums === String ? $root.proto.ErrorCode[m.code] === undefined ? m.code : $root.proto.ErrorCode[m.code] : m.code;
            }
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                d.shelf = $root.proto.ShopShelf.toObject(m.shelf, o, q + 1);
            }
            if (m.addedBeans != null && Object.hasOwnProperty.call(m, "addedBeans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.addedBeans = typeof m.addedBeans === "number" ? BigInt(m.addedBeans) : $util.Long.fromBits(m.addedBeans.low >>> 0, m.addedBeans.high >>> 0, false).toBigInt();
                else if (typeof m.addedBeans === "number")
                    d.addedBeans = o.longs === String ? String(m.addedBeans) : m.addedBeans;
                else
                    d.addedBeans = o.longs === String ? $util.Long.prototype.toString.call(m.addedBeans) : o.longs === Number ? new $util.LongBits(m.addedBeans.low >>> 0, m.addedBeans.high >>> 0).toNumber() : m.addedBeans;
            }
            return d;
        };

        /**
         * Converts this ShopBuyResp to JSON.
         * @function toJSON
         * @memberof proto.ShopBuyResp
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopBuyResp.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopBuyResp
         * @function getTypeUrl
         * @memberof proto.ShopBuyResp
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopBuyResp.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopBuyResp";
        };

        return ShopBuyResp;
    })();

    proto.ShopShelfPush = (function() {

        /**
         * Properties of a ShopShelfPush.
         * @memberof proto
         * @interface IShopShelfPush
         * @property {proto.IShopShelf|null} [shelf] ShopShelfPush shelf
         */

        /**
         * Constructs a new ShopShelfPush.
         * @memberof proto
         * @classdesc Represents a ShopShelfPush.
         * @implements IShopShelfPush
         * @constructor
         * @param {proto.IShopShelfPush=} [p] Properties to set
         */
        function ShopShelfPush(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopShelfPush shelf.
         * @member {proto.IShopShelf|null|undefined} shelf
         * @memberof proto.ShopShelfPush
         * @instance
         */
        ShopShelfPush.prototype.shelf = null;

        /**
         * Creates a new ShopShelfPush instance using the specified properties.
         * @function create
         * @memberof proto.ShopShelfPush
         * @static
         * @param {proto.IShopShelfPush=} [properties] Properties to set
         * @returns {proto.ShopShelfPush} ShopShelfPush instance
         */
        ShopShelfPush.create = function create(properties) {
            return new ShopShelfPush(properties);
        };

        /**
         * Encodes the specified ShopShelfPush message. Does not implicitly {@link proto.ShopShelfPush.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopShelfPush
         * @static
         * @param {proto.IShopShelfPush} m ShopShelfPush message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopShelfPush.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf"))
                $root.proto.ShopShelf.encode(m.shelf, w.uint32(10).fork(), q + 1).ldelim();
            return w;
        };

        /**
         * Encodes the specified ShopShelfPush message, length delimited. Does not implicitly {@link proto.ShopShelfPush.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopShelfPush
         * @static
         * @param {proto.IShopShelfPush} message ShopShelfPush message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopShelfPush.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopShelfPush message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopShelfPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopShelfPush} ShopShelfPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopShelfPush.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopShelfPush();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.shelf = $root.proto.ShopShelf.decode(r, r.uint32(), undefined, n + 1);
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopShelfPush message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopShelfPush
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopShelfPush} ShopShelfPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopShelfPush.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopShelfPush message.
         * @function verify
         * @memberof proto.ShopShelfPush
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopShelfPush.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                {
                    var e = $root.proto.ShopShelf.verify(m.shelf, n + 1);
                    if (e)
                        return "shelf." + e;
                }
            }
            return null;
        };

        /**
         * Creates a ShopShelfPush message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopShelfPush
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopShelfPush} ShopShelfPush
         */
        ShopShelfPush.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopShelfPush)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopShelfPush: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopShelfPush();
            if (d.shelf != null) {
                if (!$util.isObject(d.shelf))
                    throw TypeError(".proto.ShopShelfPush.shelf: object expected");
                m.shelf = $root.proto.ShopShelf.fromObject(d.shelf, n + 1);
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopShelfPush message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopShelfPush
         * @static
         * @param {proto.ShopShelfPush} m ShopShelfPush
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopShelfPush.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.shelf = null;
            }
            if (m.shelf != null && Object.hasOwnProperty.call(m, "shelf")) {
                d.shelf = $root.proto.ShopShelf.toObject(m.shelf, o, q + 1);
            }
            return d;
        };

        /**
         * Converts this ShopShelfPush to JSON.
         * @function toJSON
         * @memberof proto.ShopShelfPush
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopShelfPush.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopShelfPush
         * @function getTypeUrl
         * @memberof proto.ShopShelfPush
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopShelfPush.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopShelfPush";
        };

        return ShopShelfPush;
    })();

    proto.ShopShelf = (function() {

        /**
         * Properties of a ShopShelf.
         * @memberof proto
         * @interface IShopShelf
         * @property {string|null} [day] ShopShelf day
         * @property {Array.<proto.IShopItem>|null} [items] ShopShelf items
         */

        /**
         * Constructs a new ShopShelf.
         * @memberof proto
         * @classdesc Represents a ShopShelf.
         * @implements IShopShelf
         * @constructor
         * @param {proto.IShopShelf=} [p] Properties to set
         */
        function ShopShelf(p) {
            this.items = [];
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopShelf day.
         * @member {string} day
         * @memberof proto.ShopShelf
         * @instance
         */
        ShopShelf.prototype.day = "";

        /**
         * ShopShelf items.
         * @member {Array.<proto.IShopItem>} items
         * @memberof proto.ShopShelf
         * @instance
         */
        ShopShelf.prototype.items = $util.emptyArray;

        /**
         * Creates a new ShopShelf instance using the specified properties.
         * @function create
         * @memberof proto.ShopShelf
         * @static
         * @param {proto.IShopShelf=} [properties] Properties to set
         * @returns {proto.ShopShelf} ShopShelf instance
         */
        ShopShelf.create = function create(properties) {
            return new ShopShelf(properties);
        };

        /**
         * Encodes the specified ShopShelf message. Does not implicitly {@link proto.ShopShelf.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopShelf
         * @static
         * @param {proto.IShopShelf} m ShopShelf message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopShelf.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.day != null && Object.hasOwnProperty.call(m, "day"))
                w.uint32(10).string(m.day);
            if (m.items != null && m.items.length) {
                for (var i = 0; i < m.items.length; ++i)
                    $root.proto.ShopItem.encode(m.items[i], w.uint32(18).fork(), q + 1).ldelim();
            }
            return w;
        };

        /**
         * Encodes the specified ShopShelf message, length delimited. Does not implicitly {@link proto.ShopShelf.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopShelf
         * @static
         * @param {proto.IShopShelf} message ShopShelf message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopShelf.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopShelf message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopShelf
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopShelf} ShopShelf
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopShelf.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopShelf();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.day = r.string();
                        break;
                    }
                case 2: {
                        if (!(m.items && m.items.length))
                            m.items = [];
                        m.items.push($root.proto.ShopItem.decode(r, r.uint32(), undefined, n + 1));
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopShelf message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopShelf
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopShelf} ShopShelf
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopShelf.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopShelf message.
         * @function verify
         * @memberof proto.ShopShelf
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopShelf.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.day != null && Object.hasOwnProperty.call(m, "day")) {
                if (!$util.isString(m.day))
                    return "day: string expected";
            }
            if (m.items != null && Object.hasOwnProperty.call(m, "items")) {
                if (!Array.isArray(m.items))
                    return "items: array expected";
                for (var i = 0; i < m.items.length; ++i) {
                    {
                        var e = $root.proto.ShopItem.verify(m.items[i], n + 1);
                        if (e)
                            return "items." + e;
                    }
                }
            }
            return null;
        };

        /**
         * Creates a ShopShelf message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopShelf
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopShelf} ShopShelf
         */
        ShopShelf.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopShelf)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopShelf: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopShelf();
            if (d.day != null) {
                m.day = String(d.day);
            }
            if (d.items) {
                if (!Array.isArray(d.items))
                    throw TypeError(".proto.ShopShelf.items: array expected");
                m.items = [];
                for (var i = 0; i < d.items.length; ++i) {
                    if (!$util.isObject(d.items[i]))
                        throw TypeError(".proto.ShopShelf.items: object expected");
                    m.items[i] = $root.proto.ShopItem.fromObject(d.items[i], n + 1);
                }
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopShelf message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopShelf
         * @static
         * @param {proto.ShopShelf} m ShopShelf
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopShelf.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.arrays || o.defaults) {
                d.items = [];
            }
            if (o.defaults) {
                d.day = "";
            }
            if (m.day != null && Object.hasOwnProperty.call(m, "day")) {
                d.day = m.day;
            }
            if (m.items && m.items.length) {
                d.items = [];
                for (var j = 0; j < m.items.length; ++j) {
                    d.items[j] = $root.proto.ShopItem.toObject(m.items[j], o, q + 1);
                }
            }
            return d;
        };

        /**
         * Converts this ShopShelf to JSON.
         * @function toJSON
         * @memberof proto.ShopShelf
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopShelf.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopShelf
         * @function getTypeUrl
         * @memberof proto.ShopShelf
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopShelf.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopShelf";
        };

        return ShopShelf;
    })();

    proto.ShopItem = (function() {

        /**
         * Properties of a ShopItem.
         * @memberof proto
         * @interface IShopItem
         * @property {number|null} [shopId] ShopItem shopId
         * @property {string|null} [name] ShopItem name
         * @property {number|null} [priceFen] ShopItem priceFen
         * @property {number|Long|null} [beans] ShopItem beans
         * @property {number|null} [dailyLimit] ShopItem dailyLimit
         * @property {number|null} [purchased] ShopItem purchased
         * @property {string|null} [iconKey] ShopItem iconKey
         */

        /**
         * Constructs a new ShopItem.
         * @memberof proto
         * @classdesc Represents a ShopItem.
         * @implements IShopItem
         * @constructor
         * @param {proto.IShopItem=} [p] Properties to set
         */
        function ShopItem(p) {
            if (p)
                for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)
                    if (p[ks[i]] != null && ks[i] !== "__proto__")
                        this[ks[i]] = p[ks[i]];
        }

        /**
         * ShopItem shopId.
         * @member {number} shopId
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.shopId = 0;

        /**
         * ShopItem name.
         * @member {string} name
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.name = "";

        /**
         * ShopItem priceFen.
         * @member {number} priceFen
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.priceFen = 0;

        /**
         * ShopItem beans.
         * @member {number|Long} beans
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.beans = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ShopItem dailyLimit.
         * @member {number} dailyLimit
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.dailyLimit = 0;

        /**
         * ShopItem purchased.
         * @member {number} purchased
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.purchased = 0;

        /**
         * ShopItem iconKey.
         * @member {string} iconKey
         * @memberof proto.ShopItem
         * @instance
         */
        ShopItem.prototype.iconKey = "";

        /**
         * Creates a new ShopItem instance using the specified properties.
         * @function create
         * @memberof proto.ShopItem
         * @static
         * @param {proto.IShopItem=} [properties] Properties to set
         * @returns {proto.ShopItem} ShopItem instance
         */
        ShopItem.create = function create(properties) {
            return new ShopItem(properties);
        };

        /**
         * Encodes the specified ShopItem message. Does not implicitly {@link proto.ShopItem.verify|verify} messages.
         * @function encode
         * @memberof proto.ShopItem
         * @static
         * @param {proto.IShopItem} m ShopItem message or plain object to encode
         * @param {$protobuf.Writer} [w] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopItem.encode = function encode(m, w, q) {
            if (!w)
                w = $Writer.create();
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId"))
                w.uint32(8).int32(m.shopId);
            if (m.name != null && Object.hasOwnProperty.call(m, "name"))
                w.uint32(18).string(m.name);
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen"))
                w.uint32(24).int32(m.priceFen);
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans"))
                w.uint32(32).int64(m.beans);
            if (m.dailyLimit != null && Object.hasOwnProperty.call(m, "dailyLimit"))
                w.uint32(40).int32(m.dailyLimit);
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased"))
                w.uint32(48).int32(m.purchased);
            if (m.iconKey != null && Object.hasOwnProperty.call(m, "iconKey"))
                w.uint32(58).string(m.iconKey);
            return w;
        };

        /**
         * Encodes the specified ShopItem message, length delimited. Does not implicitly {@link proto.ShopItem.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ShopItem
         * @static
         * @param {proto.IShopItem} message ShopItem message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ShopItem.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
        };

        /**
         * Decodes a ShopItem message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ShopItem
         * @static
         * @param {$protobuf.Reader|Uint8Array} r Reader or buffer to decode from
         * @param {number} [l] Message length if known beforehand
         * @returns {proto.ShopItem} ShopItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopItem.decode = function decode(r, l, e, n) {
            if (!(r instanceof $Reader))
                r = $Reader.create(r);
            if (n === undefined)
                n = 0;
            if (n > $Reader.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var c, m;
            if (l === undefined)
                c = r.len;
            else {
                c = r.pos + l;
                if (c > r.len)
                    throw RangeError("index out of range");
                l = r.len;
                r.len = c;
            }
            m = new $root.proto.ShopItem();
            while (r.pos < c) {
                var t = r.uint32();
                if (t === e)
                    break;
                switch (t >>> 3) {
                case 1: {
                        m.shopId = r.int32();
                        break;
                    }
                case 2: {
                        m.name = r.string();
                        break;
                    }
                case 3: {
                        m.priceFen = r.int32();
                        break;
                    }
                case 4: {
                        m.beans = r.int64();
                        break;
                    }
                case 5: {
                        m.dailyLimit = r.int32();
                        break;
                    }
                case 6: {
                        m.purchased = r.int32();
                        break;
                    }
                case 7: {
                        m.iconKey = r.string();
                        break;
                    }
                default:
                    r.skipType(t & 7, n);
                    break;
                }
            }
            if (l !== undefined) {
                if (r.pos !== c)
                    throw RangeError("index out of range");
                r.len = l;
            }
            return m;
        };

        /**
         * Decodes a ShopItem message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ShopItem
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ShopItem} ShopItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ShopItem.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a ShopItem message.
         * @function verify
         * @memberof proto.ShopItem
         * @static
         * @param {Object.<string,*>} m Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ShopItem.verify = function verify(m, n) {
            if (typeof m !== "object" || m === null)
                return "object expected";
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                return "maximum nesting depth exceeded";
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId")) {
                if (!$util.isInteger(m.shopId))
                    return "shopId: integer expected";
            }
            if (m.name != null && Object.hasOwnProperty.call(m, "name")) {
                if (!$util.isString(m.name))
                    return "name: string expected";
            }
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen")) {
                if (!$util.isInteger(m.priceFen))
                    return "priceFen: integer expected";
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (!$util.isInteger(m.beans) && !(m.beans && $util.isInteger(m.beans.low) && $util.isInteger(m.beans.high)))
                    return "beans: integer|Long expected";
            }
            if (m.dailyLimit != null && Object.hasOwnProperty.call(m, "dailyLimit")) {
                if (!$util.isInteger(m.dailyLimit))
                    return "dailyLimit: integer expected";
            }
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased")) {
                if (!$util.isInteger(m.purchased))
                    return "purchased: integer expected";
            }
            if (m.iconKey != null && Object.hasOwnProperty.call(m, "iconKey")) {
                if (!$util.isString(m.iconKey))
                    return "iconKey: string expected";
            }
            return null;
        };

        /**
         * Creates a ShopItem message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ShopItem
         * @static
         * @param {Object.<string,*>} d Plain object
         * @returns {proto.ShopItem} ShopItem
         */
        ShopItem.fromObject = function fromObject(d, n) {
            if (d instanceof $root.proto.ShopItem)
                return d;
            if (!$util.isObject(d))
                throw TypeError(".proto.ShopItem: object expected");
            if (n === undefined)
                n = 0;
            if (n > $util.recursionLimit)
                throw Error("maximum nesting depth exceeded");
            var m = new $root.proto.ShopItem();
            if (d.shopId != null) {
                m.shopId = d.shopId | 0;
            }
            if (d.name != null) {
                m.name = String(d.name);
            }
            if (d.priceFen != null) {
                m.priceFen = d.priceFen | 0;
            }
            if (d.beans != null) {
                if ($util.Long)
                    m.beans = $util.Long.fromValue(d.beans, false);
                else if (typeof d.beans === "string")
                    m.beans = parseInt(d.beans, 10);
                else if (typeof d.beans === "number")
                    m.beans = d.beans;
                else if (typeof d.beans === "object")
                    m.beans = new $util.LongBits(d.beans.low >>> 0, d.beans.high >>> 0).toNumber();
            }
            if (d.dailyLimit != null) {
                m.dailyLimit = d.dailyLimit | 0;
            }
            if (d.purchased != null) {
                m.purchased = d.purchased | 0;
            }
            if (d.iconKey != null) {
                m.iconKey = String(d.iconKey);
            }
            return m;
        };

        /**
         * Creates a plain object from a ShopItem message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ShopItem
         * @static
         * @param {proto.ShopItem} m ShopItem
         * @param {$protobuf.IConversionOptions} [o] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ShopItem.toObject = function toObject(m, o, q) {
            if (!o)
                o = {};
            if (q === undefined)
                q = 0;
            if (q > $util.recursionLimit)
                throw Error("max depth exceeded");
            var d = {};
            if (o.defaults) {
                d.shopId = 0;
                d.name = "";
                d.priceFen = 0;
                if ($util.Long) {
                    var n = new $util.Long(0, 0, false);
                    d.beans = o.longs === String ? n.toString() : o.longs === Number ? n.toNumber() : typeof BigInt !== "undefined" && o.longs === BigInt ? n.toBigInt() : n;
                } else
                    d.beans = o.longs === String ? "0" : typeof BigInt !== "undefined" && o.longs === BigInt ? BigInt("0") : 0;
                d.dailyLimit = 0;
                d.purchased = 0;
                d.iconKey = "";
            }
            if (m.shopId != null && Object.hasOwnProperty.call(m, "shopId")) {
                d.shopId = m.shopId;
            }
            if (m.name != null && Object.hasOwnProperty.call(m, "name")) {
                d.name = m.name;
            }
            if (m.priceFen != null && Object.hasOwnProperty.call(m, "priceFen")) {
                d.priceFen = m.priceFen;
            }
            if (m.beans != null && Object.hasOwnProperty.call(m, "beans")) {
                if (typeof BigInt !== "undefined" && o.longs === BigInt)
                    d.beans = typeof m.beans === "number" ? BigInt(m.beans) : $util.Long.fromBits(m.beans.low >>> 0, m.beans.high >>> 0, false).toBigInt();
                else if (typeof m.beans === "number")
                    d.beans = o.longs === String ? String(m.beans) : m.beans;
                else
                    d.beans = o.longs === String ? $util.Long.prototype.toString.call(m.beans) : o.longs === Number ? new $util.LongBits(m.beans.low >>> 0, m.beans.high >>> 0).toNumber() : m.beans;
            }
            if (m.dailyLimit != null && Object.hasOwnProperty.call(m, "dailyLimit")) {
                d.dailyLimit = m.dailyLimit;
            }
            if (m.purchased != null && Object.hasOwnProperty.call(m, "purchased")) {
                d.purchased = m.purchased;
            }
            if (m.iconKey != null && Object.hasOwnProperty.call(m, "iconKey")) {
                d.iconKey = m.iconKey;
            }
            return d;
        };

        /**
         * Converts this ShopItem to JSON.
         * @function toJSON
         * @memberof proto.ShopItem
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ShopItem.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for ShopItem
         * @function getTypeUrl
         * @memberof proto.ShopItem
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        ShopItem.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/proto.ShopItem";
        };

        return ShopItem;
    })();

    return proto;
})();

export { $root as default };
