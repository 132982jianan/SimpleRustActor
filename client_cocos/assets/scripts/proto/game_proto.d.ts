import type * as $protobuf from "protobufjs";
import Long = require("long");
/** Namespace proto. */
export namespace proto {

    /** Properties of a ChatSendReq. */
    interface IChatSendReq {

        /** ChatSendReq channel */
        channel?: (proto.ChatChannel|null);

        /** ChatSendReq content */
        content?: (string|null);
    }

    /** Represents a ChatSendReq. */
    class ChatSendReq implements IChatSendReq {

        /**
         * Constructs a new ChatSendReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatSendReq);

        /** ChatSendReq channel. */
        public channel: proto.ChatChannel;

        /** ChatSendReq content. */
        public content: string;

        /**
         * Creates a new ChatSendReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatSendReq instance
         */
        public static create(properties?: proto.IChatSendReq): proto.ChatSendReq;

        /**
         * Encodes the specified ChatSendReq message. Does not implicitly {@link proto.ChatSendReq.verify|verify} messages.
         * @param m ChatSendReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatSendReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatSendReq message, length delimited. Does not implicitly {@link proto.ChatSendReq.verify|verify} messages.
         * @param message ChatSendReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatSendReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatSendReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatSendReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatSendReq;

        /**
         * Decodes a ChatSendReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatSendReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatSendReq;

        /**
         * Verifies a ChatSendReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatSendReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatSendReq
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatSendReq;

        /**
         * Creates a plain object from a ChatSendReq message. Also converts values to other types if specified.
         * @param m ChatSendReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatSendReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatSendReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatSendReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ChatSendResp. */
    interface IChatSendResp {

        /** ChatSendResp code */
        code?: (proto.ErrorCode|null);
    }

    /** Represents a ChatSendResp. */
    class ChatSendResp implements IChatSendResp {

        /**
         * Constructs a new ChatSendResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatSendResp);

        /** ChatSendResp code. */
        public code: proto.ErrorCode;

        /**
         * Creates a new ChatSendResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatSendResp instance
         */
        public static create(properties?: proto.IChatSendResp): proto.ChatSendResp;

        /**
         * Encodes the specified ChatSendResp message. Does not implicitly {@link proto.ChatSendResp.verify|verify} messages.
         * @param m ChatSendResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatSendResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatSendResp message, length delimited. Does not implicitly {@link proto.ChatSendResp.verify|verify} messages.
         * @param message ChatSendResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatSendResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatSendResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatSendResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatSendResp;

        /**
         * Decodes a ChatSendResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatSendResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatSendResp;

        /**
         * Verifies a ChatSendResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatSendResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatSendResp
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatSendResp;

        /**
         * Creates a plain object from a ChatSendResp message. Also converts values to other types if specified.
         * @param m ChatSendResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatSendResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatSendResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatSendResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ChatHistoryReq. */
    interface IChatHistoryReq {

        /** ChatHistoryReq channel */
        channel?: (proto.ChatChannel|null);
    }

    /** Represents a ChatHistoryReq. */
    class ChatHistoryReq implements IChatHistoryReq {

        /**
         * Constructs a new ChatHistoryReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatHistoryReq);

        /** ChatHistoryReq channel. */
        public channel: proto.ChatChannel;

        /**
         * Creates a new ChatHistoryReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatHistoryReq instance
         */
        public static create(properties?: proto.IChatHistoryReq): proto.ChatHistoryReq;

        /**
         * Encodes the specified ChatHistoryReq message. Does not implicitly {@link proto.ChatHistoryReq.verify|verify} messages.
         * @param m ChatHistoryReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatHistoryReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatHistoryReq message, length delimited. Does not implicitly {@link proto.ChatHistoryReq.verify|verify} messages.
         * @param message ChatHistoryReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatHistoryReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatHistoryReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatHistoryReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatHistoryReq;

        /**
         * Decodes a ChatHistoryReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatHistoryReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatHistoryReq;

        /**
         * Verifies a ChatHistoryReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatHistoryReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatHistoryReq
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatHistoryReq;

        /**
         * Creates a plain object from a ChatHistoryReq message. Also converts values to other types if specified.
         * @param m ChatHistoryReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatHistoryReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatHistoryReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatHistoryReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ChatHistoryResp. */
    interface IChatHistoryResp {

        /** ChatHistoryResp code */
        code?: (proto.ErrorCode|null);

        /** ChatHistoryResp channel */
        channel?: (proto.ChatChannel|null);

        /** ChatHistoryResp targetId */
        targetId?: (number|Long|null);

        /** ChatHistoryResp messages */
        messages?: (proto.IChatMessage[]|null);
    }

    /** Represents a ChatHistoryResp. */
    class ChatHistoryResp implements IChatHistoryResp {

        /**
         * Constructs a new ChatHistoryResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatHistoryResp);

        /** ChatHistoryResp code. */
        public code: proto.ErrorCode;

        /** ChatHistoryResp channel. */
        public channel: proto.ChatChannel;

        /** ChatHistoryResp targetId. */
        public targetId: (number|Long);

        /** ChatHistoryResp messages. */
        public messages: proto.IChatMessage[];

        /**
         * Creates a new ChatHistoryResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatHistoryResp instance
         */
        public static create(properties?: proto.IChatHistoryResp): proto.ChatHistoryResp;

        /**
         * Encodes the specified ChatHistoryResp message. Does not implicitly {@link proto.ChatHistoryResp.verify|verify} messages.
         * @param m ChatHistoryResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatHistoryResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatHistoryResp message, length delimited. Does not implicitly {@link proto.ChatHistoryResp.verify|verify} messages.
         * @param message ChatHistoryResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatHistoryResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatHistoryResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatHistoryResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatHistoryResp;

        /**
         * Decodes a ChatHistoryResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatHistoryResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatHistoryResp;

        /**
         * Verifies a ChatHistoryResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatHistoryResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatHistoryResp
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatHistoryResp;

        /**
         * Creates a plain object from a ChatHistoryResp message. Also converts values to other types if specified.
         * @param m ChatHistoryResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatHistoryResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatHistoryResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatHistoryResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ChatMessagePush. */
    interface IChatMessagePush {

        /** ChatMessagePush message */
        message?: (proto.IChatMessage|null);
    }

    /** Represents a ChatMessagePush. */
    class ChatMessagePush implements IChatMessagePush {

        /**
         * Constructs a new ChatMessagePush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatMessagePush);

        /** ChatMessagePush message. */
        public message?: (proto.IChatMessage|null);

        /**
         * Creates a new ChatMessagePush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatMessagePush instance
         */
        public static create(properties?: proto.IChatMessagePush): proto.ChatMessagePush;

        /**
         * Encodes the specified ChatMessagePush message. Does not implicitly {@link proto.ChatMessagePush.verify|verify} messages.
         * @param m ChatMessagePush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatMessagePush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatMessagePush message, length delimited. Does not implicitly {@link proto.ChatMessagePush.verify|verify} messages.
         * @param message ChatMessagePush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatMessagePush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatMessagePush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatMessagePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatMessagePush;

        /**
         * Decodes a ChatMessagePush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatMessagePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatMessagePush;

        /**
         * Verifies a ChatMessagePush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatMessagePush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatMessagePush
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatMessagePush;

        /**
         * Creates a plain object from a ChatMessagePush message. Also converts values to other types if specified.
         * @param m ChatMessagePush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatMessagePush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatMessagePush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatMessagePush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** ChatChannel enum. */
    enum ChatChannel {
        ChatUnknown = 0,
        ChatRoom = 2
    }

    /** Properties of a ChatMessage. */
    interface IChatMessage {

        /** ChatMessage msgUid */
        msgUid?: (number|Long|null);

        /** ChatMessage channel */
        channel?: (proto.ChatChannel|null);

        /** ChatMessage senderId */
        senderId?: (number|Long|null);

        /** ChatMessage senderName */
        senderName?: (string|null);

        /** ChatMessage targetId */
        targetId?: (number|Long|null);

        /** ChatMessage content */
        content?: (string|null);

        /** ChatMessage timestamp */
        timestamp?: (number|Long|null);
    }

    /** Represents a ChatMessage. */
    class ChatMessage implements IChatMessage {

        /**
         * Constructs a new ChatMessage.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IChatMessage);

        /** ChatMessage msgUid. */
        public msgUid: (number|Long);

        /** ChatMessage channel. */
        public channel: proto.ChatChannel;

        /** ChatMessage senderId. */
        public senderId: (number|Long);

        /** ChatMessage senderName. */
        public senderName: string;

        /** ChatMessage targetId. */
        public targetId: (number|Long);

        /** ChatMessage content. */
        public content: string;

        /** ChatMessage timestamp. */
        public timestamp: (number|Long);

        /**
         * Creates a new ChatMessage instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ChatMessage instance
         */
        public static create(properties?: proto.IChatMessage): proto.ChatMessage;

        /**
         * Encodes the specified ChatMessage message. Does not implicitly {@link proto.ChatMessage.verify|verify} messages.
         * @param m ChatMessage message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IChatMessage, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ChatMessage message, length delimited. Does not implicitly {@link proto.ChatMessage.verify|verify} messages.
         * @param message ChatMessage message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IChatMessage, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ChatMessage message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ChatMessage
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ChatMessage;

        /**
         * Decodes a ChatMessage message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ChatMessage
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ChatMessage;

        /**
         * Verifies a ChatMessage message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ChatMessage message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ChatMessage
         */
        public static fromObject(d: { [k: string]: any }): proto.ChatMessage;

        /**
         * Creates a plain object from a ChatMessage message. Also converts values to other types if specified.
         * @param m ChatMessage
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ChatMessage, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ChatMessage to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ChatMessage
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** ErrorCode enum. */
    enum ErrorCode {
        ErrOk = 0,
        ErrUnknown = 1,
        ErrInvalidParam = 2,
        ErrNotLoggedIn = 3,
        ErrServerBusy = 4,
        LoginAlreadyLogin = 100,
        LoginInvalidAccount = 101,
        LoginSectorNotFound = 102,
        BeanNotEnough = 200,
        MatchAlreadyInQueue = 201,
        MatchNotInQueue = 202,
        MatchAlreadyInRoom = 203,
        GomokuRoomNotFound = 300,
        GomokuNotYourTurn = 301,
        GomokuCellOccupied = 302,
        GomokuOutOfBounds = 303,
        GomokuAlreadyFinished = 304,
        GomokuDrawAlreadyPending = 305,
        GomokuDrawNoPending = 306,
        ChatEmptyContent = 400,
        ChatTooLong = 401,
        ChatNotInRoom = 403,
        ShopDailyLimit = 800,
        ShopOfferChanged = 801,
        GomokuReplayUnavailable = 900
    }

    /** Properties of a ClientMsg. */
    interface IClientMsg {

        /** ClientMsg msgId */
        msgId?: (proto.MsgId|null);

        /** ClientMsg body */
        body?: (Uint8Array|null);
    }

    /** Represents a ClientMsg. */
    class ClientMsg implements IClientMsg {

        /**
         * Constructs a new ClientMsg.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IClientMsg);

        /** ClientMsg msgId. */
        public msgId: proto.MsgId;

        /** ClientMsg body. */
        public body: Uint8Array;

        /**
         * Creates a new ClientMsg instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ClientMsg instance
         */
        public static create(properties?: proto.IClientMsg): proto.ClientMsg;

        /**
         * Encodes the specified ClientMsg message. Does not implicitly {@link proto.ClientMsg.verify|verify} messages.
         * @param m ClientMsg message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IClientMsg, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ClientMsg message, length delimited. Does not implicitly {@link proto.ClientMsg.verify|verify} messages.
         * @param message ClientMsg message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IClientMsg, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ClientMsg message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ClientMsg
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ClientMsg;

        /**
         * Decodes a ClientMsg message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ClientMsg
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ClientMsg;

        /**
         * Verifies a ClientMsg message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ClientMsg message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ClientMsg
         */
        public static fromObject(d: { [k: string]: any }): proto.ClientMsg;

        /**
         * Creates a plain object from a ClientMsg message. Also converts values to other types if specified.
         * @param m ClientMsg
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ClientMsg, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ClientMsg to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ClientMsg
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** LoginType enum. */
    enum LoginType {
        LoginUnknown = 0,
        LoginDebug = 1
    }

    /** Properties of a HeadProfile. */
    interface IHeadProfile {

        /** HeadProfile avatarId */
        avatarId?: (number|null);

        /** HeadProfile frameId */
        frameId?: (number|null);
    }

    /** Represents a HeadProfile. */
    class HeadProfile implements IHeadProfile {

        /**
         * Constructs a new HeadProfile.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IHeadProfile);

        /** HeadProfile avatarId. */
        public avatarId: number;

        /** HeadProfile frameId. */
        public frameId: number;

        /**
         * Creates a new HeadProfile instance using the specified properties.
         * @param [properties] Properties to set
         * @returns HeadProfile instance
         */
        public static create(properties?: proto.IHeadProfile): proto.HeadProfile;

        /**
         * Encodes the specified HeadProfile message. Does not implicitly {@link proto.HeadProfile.verify|verify} messages.
         * @param m HeadProfile message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IHeadProfile, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified HeadProfile message, length delimited. Does not implicitly {@link proto.HeadProfile.verify|verify} messages.
         * @param message HeadProfile message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IHeadProfile, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a HeadProfile message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns HeadProfile
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.HeadProfile;

        /**
         * Decodes a HeadProfile message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns HeadProfile
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.HeadProfile;

        /**
         * Verifies a HeadProfile message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a HeadProfile message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns HeadProfile
         */
        public static fromObject(d: { [k: string]: any }): proto.HeadProfile;

        /**
         * Creates a plain object from a HeadProfile message. Also converts values to other types if specified.
         * @param m HeadProfile
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.HeadProfile, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this HeadProfile to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for HeadProfile
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerBrief. */
    interface IPlayerBrief {

        /** PlayerBrief playerId */
        playerId?: (number|Long|null);

        /** PlayerBrief nickname */
        nickname?: (string|null);

        /** PlayerBrief score */
        score?: (number|null);

        /** PlayerBrief beans */
        beans?: (number|Long|null);

        /** PlayerBrief online */
        online?: (boolean|null);

        /** PlayerBrief head */
        head?: (proto.IHeadProfile|null);

        /** PlayerBrief gomokuStats */
        gomokuStats?: (proto.IGomokuStatsBrief|null);

        /** PlayerBrief sectorId */
        sectorId?: (number|null);
    }

    /** Represents a PlayerBrief. */
    class PlayerBrief implements IPlayerBrief {

        /**
         * Constructs a new PlayerBrief.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerBrief);

        /** PlayerBrief playerId. */
        public playerId: (number|Long);

        /** PlayerBrief nickname. */
        public nickname: string;

        /** PlayerBrief score. */
        public score: number;

        /** PlayerBrief beans. */
        public beans: (number|Long);

        /** PlayerBrief online. */
        public online: boolean;

        /** PlayerBrief head. */
        public head?: (proto.IHeadProfile|null);

        /** PlayerBrief gomokuStats. */
        public gomokuStats?: (proto.IGomokuStatsBrief|null);

        /** PlayerBrief sectorId. */
        public sectorId: number;

        /**
         * Creates a new PlayerBrief instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerBrief instance
         */
        public static create(properties?: proto.IPlayerBrief): proto.PlayerBrief;

        /**
         * Encodes the specified PlayerBrief message. Does not implicitly {@link proto.PlayerBrief.verify|verify} messages.
         * @param m PlayerBrief message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerBrief, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerBrief message, length delimited. Does not implicitly {@link proto.PlayerBrief.verify|verify} messages.
         * @param message PlayerBrief message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerBrief, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerBrief message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerBrief;

        /**
         * Decodes a PlayerBrief message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerBrief;

        /**
         * Verifies a PlayerBrief message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerBrief message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerBrief
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerBrief;

        /**
         * Creates a plain object from a PlayerBrief message. Also converts values to other types if specified.
         * @param m PlayerBrief
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerBrief, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerBrief to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerBrief
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuStatsBrief. */
    interface IGomokuStatsBrief {

        /** GomokuStatsBrief wins */
        wins?: (number|null);

        /** GomokuStatsBrief losses */
        losses?: (number|null);

        /** GomokuStatsBrief draws */
        draws?: (number|null);
    }

    /** Represents a GomokuStatsBrief. */
    class GomokuStatsBrief implements IGomokuStatsBrief {

        /**
         * Constructs a new GomokuStatsBrief.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuStatsBrief);

        /** GomokuStatsBrief wins. */
        public wins: number;

        /** GomokuStatsBrief losses. */
        public losses: number;

        /** GomokuStatsBrief draws. */
        public draws: number;

        /**
         * Creates a new GomokuStatsBrief instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuStatsBrief instance
         */
        public static create(properties?: proto.IGomokuStatsBrief): proto.GomokuStatsBrief;

        /**
         * Encodes the specified GomokuStatsBrief message. Does not implicitly {@link proto.GomokuStatsBrief.verify|verify} messages.
         * @param m GomokuStatsBrief message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuStatsBrief, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuStatsBrief message, length delimited. Does not implicitly {@link proto.GomokuStatsBrief.verify|verify} messages.
         * @param message GomokuStatsBrief message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuStatsBrief, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuStatsBrief message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuStatsBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuStatsBrief;

        /**
         * Decodes a GomokuStatsBrief message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuStatsBrief
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuStatsBrief;

        /**
         * Verifies a GomokuStatsBrief message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuStatsBrief message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuStatsBrief
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuStatsBrief;

        /**
         * Creates a plain object from a GomokuStatsBrief message. Also converts values to other types if specified.
         * @param m GomokuStatsBrief
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuStatsBrief, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuStatsBrief to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuStatsBrief
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a SectorInfo. */
    interface ISectorInfo {

        /** SectorInfo sectorId */
        sectorId?: (number|null);

        /** SectorInfo sectorName */
        sectorName?: (string|null);

        /** SectorInfo status */
        status?: (number|null);

        /** SectorInfo hasRole */
        hasRole?: (boolean|null);

        /** SectorInfo roleNickname */
        roleNickname?: (string|null);
    }

    /** Represents a SectorInfo. */
    class SectorInfo implements ISectorInfo {

        /**
         * Constructs a new SectorInfo.
         * @param [p] Properties to set
         */
        constructor(p?: proto.ISectorInfo);

        /** SectorInfo sectorId. */
        public sectorId: number;

        /** SectorInfo sectorName. */
        public sectorName: string;

        /** SectorInfo status. */
        public status: number;

        /** SectorInfo hasRole. */
        public hasRole: boolean;

        /** SectorInfo roleNickname. */
        public roleNickname: string;

        /**
         * Creates a new SectorInfo instance using the specified properties.
         * @param [properties] Properties to set
         * @returns SectorInfo instance
         */
        public static create(properties?: proto.ISectorInfo): proto.SectorInfo;

        /**
         * Encodes the specified SectorInfo message. Does not implicitly {@link proto.SectorInfo.verify|verify} messages.
         * @param m SectorInfo message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.ISectorInfo, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified SectorInfo message, length delimited. Does not implicitly {@link proto.SectorInfo.verify|verify} messages.
         * @param message SectorInfo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.ISectorInfo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a SectorInfo message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns SectorInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.SectorInfo;

        /**
         * Decodes a SectorInfo message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns SectorInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.SectorInfo;

        /**
         * Verifies a SectorInfo message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a SectorInfo message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns SectorInfo
         */
        public static fromObject(d: { [k: string]: any }): proto.SectorInfo;

        /**
         * Creates a plain object from a SectorInfo message. Also converts values to other types if specified.
         * @param m SectorInfo
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.SectorInfo, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this SectorInfo to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for SectorInfo
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** MsgId enum. */
    enum MsgId {
        MsgNone = 0,
        MsgHeartBeatReq = 101,
        MsgHeartBeatResp = 102,
        MsgAccountLoginReq = 103,
        MsgAccountLoginResp = 104,
        MsgSectorListReq = 105,
        MsgSectorListResp = 106,
        MsgPlayerLoginReq = 107,
        MsgPlayerLoginResp = 108,
        MsgAccountFailPush = 150,
        MsgAccountLogoutPush = 152,
        MsgPlayerLoginFinishPush = 154,
        MsgPlayerInfoPush = 156,
        MsgGameTimeSyncPush = 158,
        MsgPlayerDayChangedPush = 162,
        MsgGomokuMatchStartReq = 201,
        MsgGomokuMatchStartResp = 202,
        MsgGomokuMatchCancelReq = 203,
        MsgGomokuMatchCancelResp = 204,
        MsgGomokuMatchSuccessPush = 250,
        MsgGomokuMoveReq = 301,
        MsgGomokuMoveResp = 302,
        MsgGomokuResignReq = 303,
        MsgGomokuResignResp = 304,
        MsgGomokuDrawOfferReq = 305,
        MsgGomokuDrawOfferResp = 306,
        MsgGomokuDrawRespondReq = 307,
        MsgGomokuDrawRespondResp = 308,
        MsgGomokuRoomSnapshotPush = 350,
        MsgGomokuMovePush = 352,
        MsgGomokuDrawOfferPush = 354,
        MsgGomokuDrawResultPush = 356,
        MsgGomokuGameOverPush = 358,
        MsgGomokuPlayerStatusPush = 360,
        MsgChatSendReq = 401,
        MsgChatSendResp = 402,
        MsgChatHistoryReq = 403,
        MsgChatHistoryResp = 404,
        MsgChatMessagePush = 450,
        MsgRankListReq = 701,
        MsgRankListResp = 702,
        MsgShopListReq = 801,
        MsgShopListResp = 802,
        MsgShopBuyReq = 803,
        MsgShopBuyResp = 804,
        MsgShopShelfPush = 850,
        MsgGomokuReplayListReq = 901,
        MsgGomokuReplayListResp = 902,
        MsgGomokuReplayPlayReq = 903,
        MsgGomokuReplayPlayResp = 904
    }

    /** Properties of a GomokuMatchStartReq. */
    interface IGomokuMatchStartReq {
    }

    /** Represents a GomokuMatchStartReq. */
    class GomokuMatchStartReq implements IGomokuMatchStartReq {

        /**
         * Constructs a new GomokuMatchStartReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMatchStartReq);

        /**
         * Creates a new GomokuMatchStartReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMatchStartReq instance
         */
        public static create(properties?: proto.IGomokuMatchStartReq): proto.GomokuMatchStartReq;

        /**
         * Encodes the specified GomokuMatchStartReq message. Does not implicitly {@link proto.GomokuMatchStartReq.verify|verify} messages.
         * @param m GomokuMatchStartReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMatchStartReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMatchStartReq message, length delimited. Does not implicitly {@link proto.GomokuMatchStartReq.verify|verify} messages.
         * @param message GomokuMatchStartReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMatchStartReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMatchStartReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMatchStartReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMatchStartReq;

        /**
         * Decodes a GomokuMatchStartReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMatchStartReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMatchStartReq;

        /**
         * Verifies a GomokuMatchStartReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMatchStartReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMatchStartReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMatchStartReq;

        /**
         * Creates a plain object from a GomokuMatchStartReq message. Also converts values to other types if specified.
         * @param m GomokuMatchStartReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMatchStartReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMatchStartReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMatchStartReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMatchStartResp. */
    interface IGomokuMatchStartResp {

        /** GomokuMatchStartResp code */
        code?: (proto.ErrorCode|null);

        /** GomokuMatchStartResp remainBeans */
        remainBeans?: (number|Long|null);

        /** GomokuMatchStartResp queueSize */
        queueSize?: (number|null);
    }

    /** Represents a GomokuMatchStartResp. */
    class GomokuMatchStartResp implements IGomokuMatchStartResp {

        /**
         * Constructs a new GomokuMatchStartResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMatchStartResp);

        /** GomokuMatchStartResp code. */
        public code: proto.ErrorCode;

        /** GomokuMatchStartResp remainBeans. */
        public remainBeans: (number|Long);

        /** GomokuMatchStartResp queueSize. */
        public queueSize: number;

        /**
         * Creates a new GomokuMatchStartResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMatchStartResp instance
         */
        public static create(properties?: proto.IGomokuMatchStartResp): proto.GomokuMatchStartResp;

        /**
         * Encodes the specified GomokuMatchStartResp message. Does not implicitly {@link proto.GomokuMatchStartResp.verify|verify} messages.
         * @param m GomokuMatchStartResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMatchStartResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMatchStartResp message, length delimited. Does not implicitly {@link proto.GomokuMatchStartResp.verify|verify} messages.
         * @param message GomokuMatchStartResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMatchStartResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMatchStartResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMatchStartResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMatchStartResp;

        /**
         * Decodes a GomokuMatchStartResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMatchStartResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMatchStartResp;

        /**
         * Verifies a GomokuMatchStartResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMatchStartResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMatchStartResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMatchStartResp;

        /**
         * Creates a plain object from a GomokuMatchStartResp message. Also converts values to other types if specified.
         * @param m GomokuMatchStartResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMatchStartResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMatchStartResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMatchStartResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMatchCancelReq. */
    interface IGomokuMatchCancelReq {
    }

    /** Represents a GomokuMatchCancelReq. */
    class GomokuMatchCancelReq implements IGomokuMatchCancelReq {

        /**
         * Constructs a new GomokuMatchCancelReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMatchCancelReq);

        /**
         * Creates a new GomokuMatchCancelReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMatchCancelReq instance
         */
        public static create(properties?: proto.IGomokuMatchCancelReq): proto.GomokuMatchCancelReq;

        /**
         * Encodes the specified GomokuMatchCancelReq message. Does not implicitly {@link proto.GomokuMatchCancelReq.verify|verify} messages.
         * @param m GomokuMatchCancelReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMatchCancelReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMatchCancelReq message, length delimited. Does not implicitly {@link proto.GomokuMatchCancelReq.verify|verify} messages.
         * @param message GomokuMatchCancelReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMatchCancelReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMatchCancelReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMatchCancelReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMatchCancelReq;

        /**
         * Decodes a GomokuMatchCancelReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMatchCancelReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMatchCancelReq;

        /**
         * Verifies a GomokuMatchCancelReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMatchCancelReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMatchCancelReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMatchCancelReq;

        /**
         * Creates a plain object from a GomokuMatchCancelReq message. Also converts values to other types if specified.
         * @param m GomokuMatchCancelReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMatchCancelReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMatchCancelReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMatchCancelReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMatchCancelResp. */
    interface IGomokuMatchCancelResp {

        /** GomokuMatchCancelResp code */
        code?: (proto.ErrorCode|null);

        /** GomokuMatchCancelResp remainBeans */
        remainBeans?: (number|Long|null);
    }

    /** Represents a GomokuMatchCancelResp. */
    class GomokuMatchCancelResp implements IGomokuMatchCancelResp {

        /**
         * Constructs a new GomokuMatchCancelResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMatchCancelResp);

        /** GomokuMatchCancelResp code. */
        public code: proto.ErrorCode;

        /** GomokuMatchCancelResp remainBeans. */
        public remainBeans: (number|Long);

        /**
         * Creates a new GomokuMatchCancelResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMatchCancelResp instance
         */
        public static create(properties?: proto.IGomokuMatchCancelResp): proto.GomokuMatchCancelResp;

        /**
         * Encodes the specified GomokuMatchCancelResp message. Does not implicitly {@link proto.GomokuMatchCancelResp.verify|verify} messages.
         * @param m GomokuMatchCancelResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMatchCancelResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMatchCancelResp message, length delimited. Does not implicitly {@link proto.GomokuMatchCancelResp.verify|verify} messages.
         * @param message GomokuMatchCancelResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMatchCancelResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMatchCancelResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMatchCancelResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMatchCancelResp;

        /**
         * Decodes a GomokuMatchCancelResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMatchCancelResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMatchCancelResp;

        /**
         * Verifies a GomokuMatchCancelResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMatchCancelResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMatchCancelResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMatchCancelResp;

        /**
         * Creates a plain object from a GomokuMatchCancelResp message. Also converts values to other types if specified.
         * @param m GomokuMatchCancelResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMatchCancelResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMatchCancelResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMatchCancelResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMoveReq. */
    interface IGomokuMoveReq {

        /** GomokuMoveReq x */
        x?: (number|null);

        /** GomokuMoveReq y */
        y?: (number|null);
    }

    /** Represents a GomokuMoveReq. */
    class GomokuMoveReq implements IGomokuMoveReq {

        /**
         * Constructs a new GomokuMoveReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMoveReq);

        /** GomokuMoveReq x. */
        public x: number;

        /** GomokuMoveReq y. */
        public y: number;

        /**
         * Creates a new GomokuMoveReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMoveReq instance
         */
        public static create(properties?: proto.IGomokuMoveReq): proto.GomokuMoveReq;

        /**
         * Encodes the specified GomokuMoveReq message. Does not implicitly {@link proto.GomokuMoveReq.verify|verify} messages.
         * @param m GomokuMoveReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMoveReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMoveReq message, length delimited. Does not implicitly {@link proto.GomokuMoveReq.verify|verify} messages.
         * @param message GomokuMoveReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMoveReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMoveReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMoveReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMoveReq;

        /**
         * Decodes a GomokuMoveReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMoveReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMoveReq;

        /**
         * Verifies a GomokuMoveReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMoveReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMoveReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMoveReq;

        /**
         * Creates a plain object from a GomokuMoveReq message. Also converts values to other types if specified.
         * @param m GomokuMoveReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMoveReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMoveReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMoveReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMoveResp. */
    interface IGomokuMoveResp {

        /** GomokuMoveResp code */
        code?: (proto.ErrorCode|null);
    }

    /** Represents a GomokuMoveResp. */
    class GomokuMoveResp implements IGomokuMoveResp {

        /**
         * Constructs a new GomokuMoveResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMoveResp);

        /** GomokuMoveResp code. */
        public code: proto.ErrorCode;

        /**
         * Creates a new GomokuMoveResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMoveResp instance
         */
        public static create(properties?: proto.IGomokuMoveResp): proto.GomokuMoveResp;

        /**
         * Encodes the specified GomokuMoveResp message. Does not implicitly {@link proto.GomokuMoveResp.verify|verify} messages.
         * @param m GomokuMoveResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMoveResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMoveResp message, length delimited. Does not implicitly {@link proto.GomokuMoveResp.verify|verify} messages.
         * @param message GomokuMoveResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMoveResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMoveResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMoveResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMoveResp;

        /**
         * Decodes a GomokuMoveResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMoveResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMoveResp;

        /**
         * Verifies a GomokuMoveResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMoveResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMoveResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMoveResp;

        /**
         * Creates a plain object from a GomokuMoveResp message. Also converts values to other types if specified.
         * @param m GomokuMoveResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMoveResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMoveResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMoveResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuResignReq. */
    interface IGomokuResignReq {
    }

    /** Represents a GomokuResignReq. */
    class GomokuResignReq implements IGomokuResignReq {

        /**
         * Constructs a new GomokuResignReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuResignReq);

        /**
         * Creates a new GomokuResignReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuResignReq instance
         */
        public static create(properties?: proto.IGomokuResignReq): proto.GomokuResignReq;

        /**
         * Encodes the specified GomokuResignReq message. Does not implicitly {@link proto.GomokuResignReq.verify|verify} messages.
         * @param m GomokuResignReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuResignReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuResignReq message, length delimited. Does not implicitly {@link proto.GomokuResignReq.verify|verify} messages.
         * @param message GomokuResignReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuResignReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuResignReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuResignReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuResignReq;

        /**
         * Decodes a GomokuResignReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuResignReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuResignReq;

        /**
         * Verifies a GomokuResignReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuResignReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuResignReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuResignReq;

        /**
         * Creates a plain object from a GomokuResignReq message. Also converts values to other types if specified.
         * @param m GomokuResignReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuResignReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuResignReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuResignReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuResignResp. */
    interface IGomokuResignResp {

        /** GomokuResignResp code */
        code?: (proto.ErrorCode|null);
    }

    /** Represents a GomokuResignResp. */
    class GomokuResignResp implements IGomokuResignResp {

        /**
         * Constructs a new GomokuResignResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuResignResp);

        /** GomokuResignResp code. */
        public code: proto.ErrorCode;

        /**
         * Creates a new GomokuResignResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuResignResp instance
         */
        public static create(properties?: proto.IGomokuResignResp): proto.GomokuResignResp;

        /**
         * Encodes the specified GomokuResignResp message. Does not implicitly {@link proto.GomokuResignResp.verify|verify} messages.
         * @param m GomokuResignResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuResignResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuResignResp message, length delimited. Does not implicitly {@link proto.GomokuResignResp.verify|verify} messages.
         * @param message GomokuResignResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuResignResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuResignResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuResignResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuResignResp;

        /**
         * Decodes a GomokuResignResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuResignResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuResignResp;

        /**
         * Verifies a GomokuResignResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuResignResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuResignResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuResignResp;

        /**
         * Creates a plain object from a GomokuResignResp message. Also converts values to other types if specified.
         * @param m GomokuResignResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuResignResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuResignResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuResignResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawOfferReq. */
    interface IGomokuDrawOfferReq {
    }

    /** Represents a GomokuDrawOfferReq. */
    class GomokuDrawOfferReq implements IGomokuDrawOfferReq {

        /**
         * Constructs a new GomokuDrawOfferReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawOfferReq);

        /**
         * Creates a new GomokuDrawOfferReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawOfferReq instance
         */
        public static create(properties?: proto.IGomokuDrawOfferReq): proto.GomokuDrawOfferReq;

        /**
         * Encodes the specified GomokuDrawOfferReq message. Does not implicitly {@link proto.GomokuDrawOfferReq.verify|verify} messages.
         * @param m GomokuDrawOfferReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawOfferReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawOfferReq message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferReq.verify|verify} messages.
         * @param message GomokuDrawOfferReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawOfferReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawOfferReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawOfferReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawOfferReq;

        /**
         * Decodes a GomokuDrawOfferReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawOfferReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawOfferReq;

        /**
         * Verifies a GomokuDrawOfferReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawOfferReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawOfferReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawOfferReq;

        /**
         * Creates a plain object from a GomokuDrawOfferReq message. Also converts values to other types if specified.
         * @param m GomokuDrawOfferReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawOfferReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawOfferReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawOfferReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawOfferResp. */
    interface IGomokuDrawOfferResp {

        /** GomokuDrawOfferResp code */
        code?: (proto.ErrorCode|null);
    }

    /** Represents a GomokuDrawOfferResp. */
    class GomokuDrawOfferResp implements IGomokuDrawOfferResp {

        /**
         * Constructs a new GomokuDrawOfferResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawOfferResp);

        /** GomokuDrawOfferResp code. */
        public code: proto.ErrorCode;

        /**
         * Creates a new GomokuDrawOfferResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawOfferResp instance
         */
        public static create(properties?: proto.IGomokuDrawOfferResp): proto.GomokuDrawOfferResp;

        /**
         * Encodes the specified GomokuDrawOfferResp message. Does not implicitly {@link proto.GomokuDrawOfferResp.verify|verify} messages.
         * @param m GomokuDrawOfferResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawOfferResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawOfferResp message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferResp.verify|verify} messages.
         * @param message GomokuDrawOfferResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawOfferResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawOfferResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawOfferResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawOfferResp;

        /**
         * Decodes a GomokuDrawOfferResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawOfferResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawOfferResp;

        /**
         * Verifies a GomokuDrawOfferResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawOfferResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawOfferResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawOfferResp;

        /**
         * Creates a plain object from a GomokuDrawOfferResp message. Also converts values to other types if specified.
         * @param m GomokuDrawOfferResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawOfferResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawOfferResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawOfferResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawRespondReq. */
    interface IGomokuDrawRespondReq {

        /** GomokuDrawRespondReq accept */
        accept?: (boolean|null);
    }

    /** Represents a GomokuDrawRespondReq. */
    class GomokuDrawRespondReq implements IGomokuDrawRespondReq {

        /**
         * Constructs a new GomokuDrawRespondReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawRespondReq);

        /** GomokuDrawRespondReq accept. */
        public accept: boolean;

        /**
         * Creates a new GomokuDrawRespondReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawRespondReq instance
         */
        public static create(properties?: proto.IGomokuDrawRespondReq): proto.GomokuDrawRespondReq;

        /**
         * Encodes the specified GomokuDrawRespondReq message. Does not implicitly {@link proto.GomokuDrawRespondReq.verify|verify} messages.
         * @param m GomokuDrawRespondReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawRespondReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawRespondReq message, length delimited. Does not implicitly {@link proto.GomokuDrawRespondReq.verify|verify} messages.
         * @param message GomokuDrawRespondReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawRespondReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawRespondReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawRespondReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawRespondReq;

        /**
         * Decodes a GomokuDrawRespondReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawRespondReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawRespondReq;

        /**
         * Verifies a GomokuDrawRespondReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawRespondReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawRespondReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawRespondReq;

        /**
         * Creates a plain object from a GomokuDrawRespondReq message. Also converts values to other types if specified.
         * @param m GomokuDrawRespondReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawRespondReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawRespondReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawRespondReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawRespondResp. */
    interface IGomokuDrawRespondResp {

        /** GomokuDrawRespondResp code */
        code?: (proto.ErrorCode|null);
    }

    /** Represents a GomokuDrawRespondResp. */
    class GomokuDrawRespondResp implements IGomokuDrawRespondResp {

        /**
         * Constructs a new GomokuDrawRespondResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawRespondResp);

        /** GomokuDrawRespondResp code. */
        public code: proto.ErrorCode;

        /**
         * Creates a new GomokuDrawRespondResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawRespondResp instance
         */
        public static create(properties?: proto.IGomokuDrawRespondResp): proto.GomokuDrawRespondResp;

        /**
         * Encodes the specified GomokuDrawRespondResp message. Does not implicitly {@link proto.GomokuDrawRespondResp.verify|verify} messages.
         * @param m GomokuDrawRespondResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawRespondResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawRespondResp message, length delimited. Does not implicitly {@link proto.GomokuDrawRespondResp.verify|verify} messages.
         * @param message GomokuDrawRespondResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawRespondResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawRespondResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawRespondResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawRespondResp;

        /**
         * Decodes a GomokuDrawRespondResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawRespondResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawRespondResp;

        /**
         * Verifies a GomokuDrawRespondResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawRespondResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawRespondResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawRespondResp;

        /**
         * Creates a plain object from a GomokuDrawRespondResp message. Also converts values to other types if specified.
         * @param m GomokuDrawRespondResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawRespondResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawRespondResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawRespondResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplayListReq. */
    interface IGomokuReplayListReq {
    }

    /** Represents a GomokuReplayListReq. */
    class GomokuReplayListReq implements IGomokuReplayListReq {

        /**
         * Constructs a new GomokuReplayListReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplayListReq);

        /**
         * Creates a new GomokuReplayListReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplayListReq instance
         */
        public static create(properties?: proto.IGomokuReplayListReq): proto.GomokuReplayListReq;

        /**
         * Encodes the specified GomokuReplayListReq message. Does not implicitly {@link proto.GomokuReplayListReq.verify|verify} messages.
         * @param m GomokuReplayListReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplayListReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplayListReq message, length delimited. Does not implicitly {@link proto.GomokuReplayListReq.verify|verify} messages.
         * @param message GomokuReplayListReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplayListReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplayListReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplayListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplayListReq;

        /**
         * Decodes a GomokuReplayListReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplayListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplayListReq;

        /**
         * Verifies a GomokuReplayListReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplayListReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplayListReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplayListReq;

        /**
         * Creates a plain object from a GomokuReplayListReq message. Also converts values to other types if specified.
         * @param m GomokuReplayListReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplayListReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplayListReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplayListReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplayListResp. */
    interface IGomokuReplayListResp {

        /** GomokuReplayListResp code */
        code?: (proto.ErrorCode|null);

        /** GomokuReplayListResp games */
        games?: (proto.IGomokuReplaySummary[]|null);
    }

    /** Represents a GomokuReplayListResp. */
    class GomokuReplayListResp implements IGomokuReplayListResp {

        /**
         * Constructs a new GomokuReplayListResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplayListResp);

        /** GomokuReplayListResp code. */
        public code: proto.ErrorCode;

        /** GomokuReplayListResp games. */
        public games: proto.IGomokuReplaySummary[];

        /**
         * Creates a new GomokuReplayListResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplayListResp instance
         */
        public static create(properties?: proto.IGomokuReplayListResp): proto.GomokuReplayListResp;

        /**
         * Encodes the specified GomokuReplayListResp message. Does not implicitly {@link proto.GomokuReplayListResp.verify|verify} messages.
         * @param m GomokuReplayListResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplayListResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplayListResp message, length delimited. Does not implicitly {@link proto.GomokuReplayListResp.verify|verify} messages.
         * @param message GomokuReplayListResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplayListResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplayListResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplayListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplayListResp;

        /**
         * Decodes a GomokuReplayListResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplayListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplayListResp;

        /**
         * Verifies a GomokuReplayListResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplayListResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplayListResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplayListResp;

        /**
         * Creates a plain object from a GomokuReplayListResp message. Also converts values to other types if specified.
         * @param m GomokuReplayListResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplayListResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplayListResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplayListResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplayPlayReq. */
    interface IGomokuReplayPlayReq {

        /** GomokuReplayPlayReq replayId */
        replayId?: (number|Long|null);
    }

    /** Represents a GomokuReplayPlayReq. */
    class GomokuReplayPlayReq implements IGomokuReplayPlayReq {

        /**
         * Constructs a new GomokuReplayPlayReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplayPlayReq);

        /** GomokuReplayPlayReq replayId. */
        public replayId: (number|Long);

        /**
         * Creates a new GomokuReplayPlayReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplayPlayReq instance
         */
        public static create(properties?: proto.IGomokuReplayPlayReq): proto.GomokuReplayPlayReq;

        /**
         * Encodes the specified GomokuReplayPlayReq message. Does not implicitly {@link proto.GomokuReplayPlayReq.verify|verify} messages.
         * @param m GomokuReplayPlayReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplayPlayReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplayPlayReq message, length delimited. Does not implicitly {@link proto.GomokuReplayPlayReq.verify|verify} messages.
         * @param message GomokuReplayPlayReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplayPlayReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplayPlayReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplayPlayReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplayPlayReq;

        /**
         * Decodes a GomokuReplayPlayReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplayPlayReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplayPlayReq;

        /**
         * Verifies a GomokuReplayPlayReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplayPlayReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplayPlayReq
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplayPlayReq;

        /**
         * Creates a plain object from a GomokuReplayPlayReq message. Also converts values to other types if specified.
         * @param m GomokuReplayPlayReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplayPlayReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplayPlayReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplayPlayReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplayPlayResp. */
    interface IGomokuReplayPlayResp {

        /** GomokuReplayPlayResp code */
        code?: (proto.ErrorCode|null);

        /** GomokuReplayPlayResp replayId */
        replayId?: (number|Long|null);

        /** GomokuReplayPlayResp actions */
        actions?: (proto.IGomokuReplayAction[]|null);
    }

    /** Represents a GomokuReplayPlayResp. */
    class GomokuReplayPlayResp implements IGomokuReplayPlayResp {

        /**
         * Constructs a new GomokuReplayPlayResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplayPlayResp);

        /** GomokuReplayPlayResp code. */
        public code: proto.ErrorCode;

        /** GomokuReplayPlayResp replayId. */
        public replayId: (number|Long);

        /** GomokuReplayPlayResp actions. */
        public actions: proto.IGomokuReplayAction[];

        /**
         * Creates a new GomokuReplayPlayResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplayPlayResp instance
         */
        public static create(properties?: proto.IGomokuReplayPlayResp): proto.GomokuReplayPlayResp;

        /**
         * Encodes the specified GomokuReplayPlayResp message. Does not implicitly {@link proto.GomokuReplayPlayResp.verify|verify} messages.
         * @param m GomokuReplayPlayResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplayPlayResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplayPlayResp message, length delimited. Does not implicitly {@link proto.GomokuReplayPlayResp.verify|verify} messages.
         * @param message GomokuReplayPlayResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplayPlayResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplayPlayResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplayPlayResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplayPlayResp;

        /**
         * Decodes a GomokuReplayPlayResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplayPlayResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplayPlayResp;

        /**
         * Verifies a GomokuReplayPlayResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplayPlayResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplayPlayResp
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplayPlayResp;

        /**
         * Creates a plain object from a GomokuReplayPlayResp message. Also converts values to other types if specified.
         * @param m GomokuReplayPlayResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplayPlayResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplayPlayResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplayPlayResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMatchSuccessPush. */
    interface IGomokuMatchSuccessPush {

        /** GomokuMatchSuccessPush roomId */
        roomId?: (number|Long|null);

        /** GomokuMatchSuccessPush opponentId */
        opponentId?: (number|Long|null);

        /** GomokuMatchSuccessPush opponentName */
        opponentName?: (string|null);

        /** GomokuMatchSuccessPush myColor */
        myColor?: (number|null);
    }

    /** Represents a GomokuMatchSuccessPush. */
    class GomokuMatchSuccessPush implements IGomokuMatchSuccessPush {

        /**
         * Constructs a new GomokuMatchSuccessPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMatchSuccessPush);

        /** GomokuMatchSuccessPush roomId. */
        public roomId: (number|Long);

        /** GomokuMatchSuccessPush opponentId. */
        public opponentId: (number|Long);

        /** GomokuMatchSuccessPush opponentName. */
        public opponentName: string;

        /** GomokuMatchSuccessPush myColor. */
        public myColor: number;

        /**
         * Creates a new GomokuMatchSuccessPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMatchSuccessPush instance
         */
        public static create(properties?: proto.IGomokuMatchSuccessPush): proto.GomokuMatchSuccessPush;

        /**
         * Encodes the specified GomokuMatchSuccessPush message. Does not implicitly {@link proto.GomokuMatchSuccessPush.verify|verify} messages.
         * @param m GomokuMatchSuccessPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMatchSuccessPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMatchSuccessPush message, length delimited. Does not implicitly {@link proto.GomokuMatchSuccessPush.verify|verify} messages.
         * @param message GomokuMatchSuccessPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMatchSuccessPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMatchSuccessPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMatchSuccessPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMatchSuccessPush;

        /**
         * Decodes a GomokuMatchSuccessPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMatchSuccessPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMatchSuccessPush;

        /**
         * Verifies a GomokuMatchSuccessPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMatchSuccessPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMatchSuccessPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMatchSuccessPush;

        /**
         * Creates a plain object from a GomokuMatchSuccessPush message. Also converts values to other types if specified.
         * @param m GomokuMatchSuccessPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMatchSuccessPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMatchSuccessPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMatchSuccessPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuRoomSnapshotPush. */
    interface IGomokuRoomSnapshotPush {

        /** GomokuRoomSnapshotPush roomId */
        roomId?: (number|Long|null);

        /** GomokuRoomSnapshotPush players */
        players?: (proto.IGomokuRoomPlayerInfo[]|null);

        /** GomokuRoomSnapshotPush board */
        board?: (number[]|null);

        /** GomokuRoomSnapshotPush currentTurn */
        currentTurn?: (proto.GomokuPieceColor|null);

        /** GomokuRoomSnapshotPush lastMove */
        lastMove?: (proto.IGomokuMoveRecord|null);

        /** GomokuRoomSnapshotPush totalSteps */
        totalSteps?: (number|null);

        /** GomokuRoomSnapshotPush finished */
        finished?: (boolean|null);

        /** GomokuRoomSnapshotPush pendingDrawOfferBy */
        pendingDrawOfferBy?: (number|Long|null);

        /** GomokuRoomSnapshotPush recentChats */
        recentChats?: (proto.IChatMessage[]|null);
    }

    /** Represents a GomokuRoomSnapshotPush. */
    class GomokuRoomSnapshotPush implements IGomokuRoomSnapshotPush {

        /**
         * Constructs a new GomokuRoomSnapshotPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuRoomSnapshotPush);

        /** GomokuRoomSnapshotPush roomId. */
        public roomId: (number|Long);

        /** GomokuRoomSnapshotPush players. */
        public players: proto.IGomokuRoomPlayerInfo[];

        /** GomokuRoomSnapshotPush board. */
        public board: number[];

        /** GomokuRoomSnapshotPush currentTurn. */
        public currentTurn: proto.GomokuPieceColor;

        /** GomokuRoomSnapshotPush lastMove. */
        public lastMove?: (proto.IGomokuMoveRecord|null);

        /** GomokuRoomSnapshotPush totalSteps. */
        public totalSteps: number;

        /** GomokuRoomSnapshotPush finished. */
        public finished: boolean;

        /** GomokuRoomSnapshotPush pendingDrawOfferBy. */
        public pendingDrawOfferBy: (number|Long);

        /** GomokuRoomSnapshotPush recentChats. */
        public recentChats: proto.IChatMessage[];

        /**
         * Creates a new GomokuRoomSnapshotPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuRoomSnapshotPush instance
         */
        public static create(properties?: proto.IGomokuRoomSnapshotPush): proto.GomokuRoomSnapshotPush;

        /**
         * Encodes the specified GomokuRoomSnapshotPush message. Does not implicitly {@link proto.GomokuRoomSnapshotPush.verify|verify} messages.
         * @param m GomokuRoomSnapshotPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuRoomSnapshotPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuRoomSnapshotPush message, length delimited. Does not implicitly {@link proto.GomokuRoomSnapshotPush.verify|verify} messages.
         * @param message GomokuRoomSnapshotPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuRoomSnapshotPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuRoomSnapshotPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuRoomSnapshotPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuRoomSnapshotPush;

        /**
         * Decodes a GomokuRoomSnapshotPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuRoomSnapshotPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuRoomSnapshotPush;

        /**
         * Verifies a GomokuRoomSnapshotPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuRoomSnapshotPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuRoomSnapshotPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuRoomSnapshotPush;

        /**
         * Creates a plain object from a GomokuRoomSnapshotPush message. Also converts values to other types if specified.
         * @param m GomokuRoomSnapshotPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuRoomSnapshotPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuRoomSnapshotPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuRoomSnapshotPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMovePush. */
    interface IGomokuMovePush {

        /** GomokuMovePush roomId */
        roomId?: (number|Long|null);

        /** GomokuMovePush move */
        move?: (proto.IGomokuMoveRecord|null);

        /** GomokuMovePush nextTurn */
        nextTurn?: (proto.GomokuPieceColor|null);
    }

    /** Represents a GomokuMovePush. */
    class GomokuMovePush implements IGomokuMovePush {

        /**
         * Constructs a new GomokuMovePush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMovePush);

        /** GomokuMovePush roomId. */
        public roomId: (number|Long);

        /** GomokuMovePush move. */
        public move?: (proto.IGomokuMoveRecord|null);

        /** GomokuMovePush nextTurn. */
        public nextTurn: proto.GomokuPieceColor;

        /**
         * Creates a new GomokuMovePush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMovePush instance
         */
        public static create(properties?: proto.IGomokuMovePush): proto.GomokuMovePush;

        /**
         * Encodes the specified GomokuMovePush message. Does not implicitly {@link proto.GomokuMovePush.verify|verify} messages.
         * @param m GomokuMovePush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMovePush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMovePush message, length delimited. Does not implicitly {@link proto.GomokuMovePush.verify|verify} messages.
         * @param message GomokuMovePush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMovePush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMovePush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMovePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMovePush;

        /**
         * Decodes a GomokuMovePush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMovePush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMovePush;

        /**
         * Verifies a GomokuMovePush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMovePush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMovePush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMovePush;

        /**
         * Creates a plain object from a GomokuMovePush message. Also converts values to other types if specified.
         * @param m GomokuMovePush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMovePush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMovePush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMovePush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawOfferPush. */
    interface IGomokuDrawOfferPush {

        /** GomokuDrawOfferPush roomId */
        roomId?: (number|Long|null);

        /** GomokuDrawOfferPush fromPlayerId */
        fromPlayerId?: (number|Long|null);

        /** GomokuDrawOfferPush fromNickname */
        fromNickname?: (string|null);
    }

    /** Represents a GomokuDrawOfferPush. */
    class GomokuDrawOfferPush implements IGomokuDrawOfferPush {

        /**
         * Constructs a new GomokuDrawOfferPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawOfferPush);

        /** GomokuDrawOfferPush roomId. */
        public roomId: (number|Long);

        /** GomokuDrawOfferPush fromPlayerId. */
        public fromPlayerId: (number|Long);

        /** GomokuDrawOfferPush fromNickname. */
        public fromNickname: string;

        /**
         * Creates a new GomokuDrawOfferPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawOfferPush instance
         */
        public static create(properties?: proto.IGomokuDrawOfferPush): proto.GomokuDrawOfferPush;

        /**
         * Encodes the specified GomokuDrawOfferPush message. Does not implicitly {@link proto.GomokuDrawOfferPush.verify|verify} messages.
         * @param m GomokuDrawOfferPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawOfferPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawOfferPush message, length delimited. Does not implicitly {@link proto.GomokuDrawOfferPush.verify|verify} messages.
         * @param message GomokuDrawOfferPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawOfferPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawOfferPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawOfferPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawOfferPush;

        /**
         * Decodes a GomokuDrawOfferPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawOfferPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawOfferPush;

        /**
         * Verifies a GomokuDrawOfferPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawOfferPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawOfferPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawOfferPush;

        /**
         * Creates a plain object from a GomokuDrawOfferPush message. Also converts values to other types if specified.
         * @param m GomokuDrawOfferPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawOfferPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawOfferPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawOfferPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuDrawResultPush. */
    interface IGomokuDrawResultPush {

        /** GomokuDrawResultPush roomId */
        roomId?: (number|Long|null);

        /** GomokuDrawResultPush accepted */
        accepted?: (boolean|null);

        /** GomokuDrawResultPush responderId */
        responderId?: (number|Long|null);
    }

    /** Represents a GomokuDrawResultPush. */
    class GomokuDrawResultPush implements IGomokuDrawResultPush {

        /**
         * Constructs a new GomokuDrawResultPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuDrawResultPush);

        /** GomokuDrawResultPush roomId. */
        public roomId: (number|Long);

        /** GomokuDrawResultPush accepted. */
        public accepted: boolean;

        /** GomokuDrawResultPush responderId. */
        public responderId: (number|Long);

        /**
         * Creates a new GomokuDrawResultPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuDrawResultPush instance
         */
        public static create(properties?: proto.IGomokuDrawResultPush): proto.GomokuDrawResultPush;

        /**
         * Encodes the specified GomokuDrawResultPush message. Does not implicitly {@link proto.GomokuDrawResultPush.verify|verify} messages.
         * @param m GomokuDrawResultPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuDrawResultPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuDrawResultPush message, length delimited. Does not implicitly {@link proto.GomokuDrawResultPush.verify|verify} messages.
         * @param message GomokuDrawResultPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuDrawResultPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuDrawResultPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuDrawResultPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuDrawResultPush;

        /**
         * Decodes a GomokuDrawResultPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuDrawResultPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuDrawResultPush;

        /**
         * Verifies a GomokuDrawResultPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuDrawResultPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuDrawResultPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuDrawResultPush;

        /**
         * Creates a plain object from a GomokuDrawResultPush message. Also converts values to other types if specified.
         * @param m GomokuDrawResultPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuDrawResultPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuDrawResultPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuDrawResultPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuGameOverPush. */
    interface IGomokuGameOverPush {

        /** GomokuGameOverPush roomId */
        roomId?: (number|Long|null);

        /** GomokuGameOverPush winnerColor */
        winnerColor?: (proto.GomokuPieceColor|null);

        /** GomokuGameOverPush winnerPlayerId */
        winnerPlayerId?: (number|Long|null);

        /** GomokuGameOverPush reason */
        reason?: (proto.GomokuGameOverReason|null);

        /** GomokuGameOverPush details */
        details?: (proto.IGomokuSettleDetail[]|null);
    }

    /** Represents a GomokuGameOverPush. */
    class GomokuGameOverPush implements IGomokuGameOverPush {

        /**
         * Constructs a new GomokuGameOverPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuGameOverPush);

        /** GomokuGameOverPush roomId. */
        public roomId: (number|Long);

        /** GomokuGameOverPush winnerColor. */
        public winnerColor: proto.GomokuPieceColor;

        /** GomokuGameOverPush winnerPlayerId. */
        public winnerPlayerId: (number|Long);

        /** GomokuGameOverPush reason. */
        public reason: proto.GomokuGameOverReason;

        /** GomokuGameOverPush details. */
        public details: proto.IGomokuSettleDetail[];

        /**
         * Creates a new GomokuGameOverPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuGameOverPush instance
         */
        public static create(properties?: proto.IGomokuGameOverPush): proto.GomokuGameOverPush;

        /**
         * Encodes the specified GomokuGameOverPush message. Does not implicitly {@link proto.GomokuGameOverPush.verify|verify} messages.
         * @param m GomokuGameOverPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuGameOverPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuGameOverPush message, length delimited. Does not implicitly {@link proto.GomokuGameOverPush.verify|verify} messages.
         * @param message GomokuGameOverPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuGameOverPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuGameOverPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuGameOverPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuGameOverPush;

        /**
         * Decodes a GomokuGameOverPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuGameOverPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuGameOverPush;

        /**
         * Verifies a GomokuGameOverPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuGameOverPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuGameOverPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuGameOverPush;

        /**
         * Creates a plain object from a GomokuGameOverPush message. Also converts values to other types if specified.
         * @param m GomokuGameOverPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuGameOverPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuGameOverPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuGameOverPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuPlayerStatusPush. */
    interface IGomokuPlayerStatusPush {

        /** GomokuPlayerStatusPush roomId */
        roomId?: (number|Long|null);

        /** GomokuPlayerStatusPush playerId */
        playerId?: (number|Long|null);

        /** GomokuPlayerStatusPush online */
        online?: (boolean|null);
    }

    /** Represents a GomokuPlayerStatusPush. */
    class GomokuPlayerStatusPush implements IGomokuPlayerStatusPush {

        /**
         * Constructs a new GomokuPlayerStatusPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuPlayerStatusPush);

        /** GomokuPlayerStatusPush roomId. */
        public roomId: (number|Long);

        /** GomokuPlayerStatusPush playerId. */
        public playerId: (number|Long);

        /** GomokuPlayerStatusPush online. */
        public online: boolean;

        /**
         * Creates a new GomokuPlayerStatusPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuPlayerStatusPush instance
         */
        public static create(properties?: proto.IGomokuPlayerStatusPush): proto.GomokuPlayerStatusPush;

        /**
         * Encodes the specified GomokuPlayerStatusPush message. Does not implicitly {@link proto.GomokuPlayerStatusPush.verify|verify} messages.
         * @param m GomokuPlayerStatusPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuPlayerStatusPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuPlayerStatusPush message, length delimited. Does not implicitly {@link proto.GomokuPlayerStatusPush.verify|verify} messages.
         * @param message GomokuPlayerStatusPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuPlayerStatusPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuPlayerStatusPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuPlayerStatusPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuPlayerStatusPush;

        /**
         * Decodes a GomokuPlayerStatusPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuPlayerStatusPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuPlayerStatusPush;

        /**
         * Verifies a GomokuPlayerStatusPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuPlayerStatusPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuPlayerStatusPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuPlayerStatusPush;

        /**
         * Creates a plain object from a GomokuPlayerStatusPush message. Also converts values to other types if specified.
         * @param m GomokuPlayerStatusPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuPlayerStatusPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuPlayerStatusPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuPlayerStatusPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** GomokuPieceColor enum. */
    enum GomokuPieceColor {
        GomokuPieceNone = 0,
        GomokuPieceBlack = 1,
        GomokuPieceWhite = 2
    }

    /** GomokuGameOverReason enum. */
    enum GomokuGameOverReason {
        GomokuGameOverNone = 0,
        GomokuGameOverFiveInRow = 1,
        GomokuGameOverResign = 2,
        GomokuGameOverDrawAgree = 3,
        GomokuGameOverBoardFull = 4
    }

    /** Properties of a GomokuRoomPlayerInfo. */
    interface IGomokuRoomPlayerInfo {

        /** GomokuRoomPlayerInfo brief */
        brief?: (proto.IPlayerBrief|null);

        /** GomokuRoomPlayerInfo color */
        color?: (proto.GomokuPieceColor|null);

        /** GomokuRoomPlayerInfo online */
        online?: (boolean|null);
    }

    /** Represents a GomokuRoomPlayerInfo. */
    class GomokuRoomPlayerInfo implements IGomokuRoomPlayerInfo {

        /**
         * Constructs a new GomokuRoomPlayerInfo.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuRoomPlayerInfo);

        /** GomokuRoomPlayerInfo brief. */
        public brief?: (proto.IPlayerBrief|null);

        /** GomokuRoomPlayerInfo color. */
        public color: proto.GomokuPieceColor;

        /** GomokuRoomPlayerInfo online. */
        public online: boolean;

        /**
         * Creates a new GomokuRoomPlayerInfo instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuRoomPlayerInfo instance
         */
        public static create(properties?: proto.IGomokuRoomPlayerInfo): proto.GomokuRoomPlayerInfo;

        /**
         * Encodes the specified GomokuRoomPlayerInfo message. Does not implicitly {@link proto.GomokuRoomPlayerInfo.verify|verify} messages.
         * @param m GomokuRoomPlayerInfo message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuRoomPlayerInfo, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuRoomPlayerInfo message, length delimited. Does not implicitly {@link proto.GomokuRoomPlayerInfo.verify|verify} messages.
         * @param message GomokuRoomPlayerInfo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuRoomPlayerInfo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuRoomPlayerInfo message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuRoomPlayerInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuRoomPlayerInfo;

        /**
         * Decodes a GomokuRoomPlayerInfo message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuRoomPlayerInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuRoomPlayerInfo;

        /**
         * Verifies a GomokuRoomPlayerInfo message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuRoomPlayerInfo message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuRoomPlayerInfo
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuRoomPlayerInfo;

        /**
         * Creates a plain object from a GomokuRoomPlayerInfo message. Also converts values to other types if specified.
         * @param m GomokuRoomPlayerInfo
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuRoomPlayerInfo, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuRoomPlayerInfo to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuRoomPlayerInfo
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuMoveRecord. */
    interface IGomokuMoveRecord {

        /** GomokuMoveRecord step */
        step?: (number|null);

        /** GomokuMoveRecord x */
        x?: (number|null);

        /** GomokuMoveRecord y */
        y?: (number|null);

        /** GomokuMoveRecord color */
        color?: (proto.GomokuPieceColor|null);

        /** GomokuMoveRecord playerId */
        playerId?: (number|Long|null);

        /** GomokuMoveRecord timestamp */
        timestamp?: (number|Long|null);
    }

    /** Represents a GomokuMoveRecord. */
    class GomokuMoveRecord implements IGomokuMoveRecord {

        /**
         * Constructs a new GomokuMoveRecord.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuMoveRecord);

        /** GomokuMoveRecord step. */
        public step: number;

        /** GomokuMoveRecord x. */
        public x: number;

        /** GomokuMoveRecord y. */
        public y: number;

        /** GomokuMoveRecord color. */
        public color: proto.GomokuPieceColor;

        /** GomokuMoveRecord playerId. */
        public playerId: (number|Long);

        /** GomokuMoveRecord timestamp. */
        public timestamp: (number|Long);

        /**
         * Creates a new GomokuMoveRecord instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuMoveRecord instance
         */
        public static create(properties?: proto.IGomokuMoveRecord): proto.GomokuMoveRecord;

        /**
         * Encodes the specified GomokuMoveRecord message. Does not implicitly {@link proto.GomokuMoveRecord.verify|verify} messages.
         * @param m GomokuMoveRecord message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuMoveRecord, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuMoveRecord message, length delimited. Does not implicitly {@link proto.GomokuMoveRecord.verify|verify} messages.
         * @param message GomokuMoveRecord message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuMoveRecord, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuMoveRecord message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuMoveRecord
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuMoveRecord;

        /**
         * Decodes a GomokuMoveRecord message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuMoveRecord
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuMoveRecord;

        /**
         * Verifies a GomokuMoveRecord message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuMoveRecord message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuMoveRecord
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuMoveRecord;

        /**
         * Creates a plain object from a GomokuMoveRecord message. Also converts values to other types if specified.
         * @param m GomokuMoveRecord
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuMoveRecord, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuMoveRecord to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuMoveRecord
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuSettleDetail. */
    interface IGomokuSettleDetail {

        /** GomokuSettleDetail playerId */
        playerId?: (number|Long|null);

        /** GomokuSettleDetail nickname */
        nickname?: (string|null);

        /** GomokuSettleDetail color */
        color?: (proto.GomokuPieceColor|null);

        /** GomokuSettleDetail beansDelta */
        beansDelta?: (number|Long|null);

        /** GomokuSettleDetail newBeans */
        newBeans?: (number|Long|null);

        /** GomokuSettleDetail scoreDelta */
        scoreDelta?: (number|null);

        /** GomokuSettleDetail newScore */
        newScore?: (number|null);
    }

    /** Represents a GomokuSettleDetail. */
    class GomokuSettleDetail implements IGomokuSettleDetail {

        /**
         * Constructs a new GomokuSettleDetail.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuSettleDetail);

        /** GomokuSettleDetail playerId. */
        public playerId: (number|Long);

        /** GomokuSettleDetail nickname. */
        public nickname: string;

        /** GomokuSettleDetail color. */
        public color: proto.GomokuPieceColor;

        /** GomokuSettleDetail beansDelta. */
        public beansDelta: (number|Long);

        /** GomokuSettleDetail newBeans. */
        public newBeans: (number|Long);

        /** GomokuSettleDetail scoreDelta. */
        public scoreDelta: number;

        /** GomokuSettleDetail newScore. */
        public newScore: number;

        /**
         * Creates a new GomokuSettleDetail instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuSettleDetail instance
         */
        public static create(properties?: proto.IGomokuSettleDetail): proto.GomokuSettleDetail;

        /**
         * Encodes the specified GomokuSettleDetail message. Does not implicitly {@link proto.GomokuSettleDetail.verify|verify} messages.
         * @param m GomokuSettleDetail message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuSettleDetail, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuSettleDetail message, length delimited. Does not implicitly {@link proto.GomokuSettleDetail.verify|verify} messages.
         * @param message GomokuSettleDetail message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuSettleDetail, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuSettleDetail message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuSettleDetail
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuSettleDetail;

        /**
         * Decodes a GomokuSettleDetail message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuSettleDetail
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuSettleDetail;

        /**
         * Verifies a GomokuSettleDetail message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuSettleDetail message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuSettleDetail
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuSettleDetail;

        /**
         * Creates a plain object from a GomokuSettleDetail message. Also converts values to other types if specified.
         * @param m GomokuSettleDetail
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuSettleDetail, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuSettleDetail to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuSettleDetail
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplaySummary. */
    interface IGomokuReplaySummary {

        /** GomokuReplaySummary replayId */
        replayId?: (number|Long|null);

        /** GomokuReplaySummary endedAt */
        endedAt?: (number|Long|null);

        /** GomokuReplaySummary expiresAt */
        expiresAt?: (number|Long|null);

        /** GomokuReplaySummary players */
        players?: (proto.IGomokuReplaySeat[]|null);

        /** GomokuReplaySummary winner */
        winner?: (proto.GomokuPieceColor|null);

        /** GomokuReplaySummary reason */
        reason?: (proto.GomokuGameOverReason|null);

        /** GomokuReplaySummary moveCount */
        moveCount?: (number|null);

        /** GomokuReplaySummary boardSize */
        boardSize?: (number|null);
    }

    /** Represents a GomokuReplaySummary. */
    class GomokuReplaySummary implements IGomokuReplaySummary {

        /**
         * Constructs a new GomokuReplaySummary.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplaySummary);

        /** GomokuReplaySummary replayId. */
        public replayId: (number|Long);

        /** GomokuReplaySummary endedAt. */
        public endedAt: (number|Long);

        /** GomokuReplaySummary expiresAt. */
        public expiresAt: (number|Long);

        /** GomokuReplaySummary players. */
        public players: proto.IGomokuReplaySeat[];

        /** GomokuReplaySummary winner. */
        public winner: proto.GomokuPieceColor;

        /** GomokuReplaySummary reason. */
        public reason: proto.GomokuGameOverReason;

        /** GomokuReplaySummary moveCount. */
        public moveCount: number;

        /** GomokuReplaySummary boardSize. */
        public boardSize: number;

        /**
         * Creates a new GomokuReplaySummary instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplaySummary instance
         */
        public static create(properties?: proto.IGomokuReplaySummary): proto.GomokuReplaySummary;

        /**
         * Encodes the specified GomokuReplaySummary message. Does not implicitly {@link proto.GomokuReplaySummary.verify|verify} messages.
         * @param m GomokuReplaySummary message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplaySummary, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplaySummary message, length delimited. Does not implicitly {@link proto.GomokuReplaySummary.verify|verify} messages.
         * @param message GomokuReplaySummary message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplaySummary, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplaySummary message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplaySummary
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplaySummary;

        /**
         * Decodes a GomokuReplaySummary message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplaySummary
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplaySummary;

        /**
         * Verifies a GomokuReplaySummary message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplaySummary message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplaySummary
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplaySummary;

        /**
         * Creates a plain object from a GomokuReplaySummary message. Also converts values to other types if specified.
         * @param m GomokuReplaySummary
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplaySummary, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplaySummary to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplaySummary
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplaySeat. */
    interface IGomokuReplaySeat {

        /** GomokuReplaySeat playerId */
        playerId?: (number|Long|null);

        /** GomokuReplaySeat nickname */
        nickname?: (string|null);

        /** GomokuReplaySeat color */
        color?: (proto.GomokuPieceColor|null);
    }

    /** Represents a GomokuReplaySeat. */
    class GomokuReplaySeat implements IGomokuReplaySeat {

        /**
         * Constructs a new GomokuReplaySeat.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplaySeat);

        /** GomokuReplaySeat playerId. */
        public playerId: (number|Long);

        /** GomokuReplaySeat nickname. */
        public nickname: string;

        /** GomokuReplaySeat color. */
        public color: proto.GomokuPieceColor;

        /**
         * Creates a new GomokuReplaySeat instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplaySeat instance
         */
        public static create(properties?: proto.IGomokuReplaySeat): proto.GomokuReplaySeat;

        /**
         * Encodes the specified GomokuReplaySeat message. Does not implicitly {@link proto.GomokuReplaySeat.verify|verify} messages.
         * @param m GomokuReplaySeat message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplaySeat, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplaySeat message, length delimited. Does not implicitly {@link proto.GomokuReplaySeat.verify|verify} messages.
         * @param message GomokuReplaySeat message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplaySeat, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplaySeat message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplaySeat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplaySeat;

        /**
         * Decodes a GomokuReplaySeat message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplaySeat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplaySeat;

        /**
         * Verifies a GomokuReplaySeat message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplaySeat message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplaySeat
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplaySeat;

        /**
         * Creates a plain object from a GomokuReplaySeat message. Also converts values to other types if specified.
         * @param m GomokuReplaySeat
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplaySeat, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplaySeat to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplaySeat
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GomokuReplayAction. */
    interface IGomokuReplayAction {

        /** GomokuReplayAction kind */
        kind?: (proto.GomokuReplayActionKind|null);

        /** GomokuReplayAction color */
        color?: (proto.GomokuPieceColor|null);

        /** GomokuReplayAction x */
        x?: (number|null);

        /** GomokuReplayAction y */
        y?: (number|null);
    }

    /** Represents a GomokuReplayAction. */
    class GomokuReplayAction implements IGomokuReplayAction {

        /**
         * Constructs a new GomokuReplayAction.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGomokuReplayAction);

        /** GomokuReplayAction kind. */
        public kind: proto.GomokuReplayActionKind;

        /** GomokuReplayAction color. */
        public color: proto.GomokuPieceColor;

        /** GomokuReplayAction x. */
        public x: number;

        /** GomokuReplayAction y. */
        public y: number;

        /**
         * Creates a new GomokuReplayAction instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GomokuReplayAction instance
         */
        public static create(properties?: proto.IGomokuReplayAction): proto.GomokuReplayAction;

        /**
         * Encodes the specified GomokuReplayAction message. Does not implicitly {@link proto.GomokuReplayAction.verify|verify} messages.
         * @param m GomokuReplayAction message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGomokuReplayAction, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GomokuReplayAction message, length delimited. Does not implicitly {@link proto.GomokuReplayAction.verify|verify} messages.
         * @param message GomokuReplayAction message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGomokuReplayAction, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GomokuReplayAction message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GomokuReplayAction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GomokuReplayAction;

        /**
         * Decodes a GomokuReplayAction message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GomokuReplayAction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GomokuReplayAction;

        /**
         * Verifies a GomokuReplayAction message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GomokuReplayAction message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GomokuReplayAction
         */
        public static fromObject(d: { [k: string]: any }): proto.GomokuReplayAction;

        /**
         * Creates a plain object from a GomokuReplayAction message. Also converts values to other types if specified.
         * @param m GomokuReplayAction
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GomokuReplayAction, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GomokuReplayAction to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GomokuReplayAction
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** GomokuReplayActionKind enum. */
    enum GomokuReplayActionKind {
        GomokuReplayUnknown = 0,
        GomokuReplayMove = 1,
        GomokuReplayResign = 2,
        GomokuReplayOfferDraw = 3,
        GomokuReplayRejectDraw = 4,
        GomokuReplayAcceptDraw = 5
    }

    /** Properties of a HeartBeatReq. */
    interface IHeartBeatReq {

        /** HeartBeatReq clientTime */
        clientTime?: (number|Long|null);
    }

    /** Represents a HeartBeatReq. */
    class HeartBeatReq implements IHeartBeatReq {

        /**
         * Constructs a new HeartBeatReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IHeartBeatReq);

        /** HeartBeatReq clientTime. */
        public clientTime: (number|Long);

        /**
         * Creates a new HeartBeatReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns HeartBeatReq instance
         */
        public static create(properties?: proto.IHeartBeatReq): proto.HeartBeatReq;

        /**
         * Encodes the specified HeartBeatReq message. Does not implicitly {@link proto.HeartBeatReq.verify|verify} messages.
         * @param m HeartBeatReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IHeartBeatReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified HeartBeatReq message, length delimited. Does not implicitly {@link proto.HeartBeatReq.verify|verify} messages.
         * @param message HeartBeatReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IHeartBeatReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a HeartBeatReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns HeartBeatReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.HeartBeatReq;

        /**
         * Decodes a HeartBeatReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns HeartBeatReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.HeartBeatReq;

        /**
         * Verifies a HeartBeatReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a HeartBeatReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns HeartBeatReq
         */
        public static fromObject(d: { [k: string]: any }): proto.HeartBeatReq;

        /**
         * Creates a plain object from a HeartBeatReq message. Also converts values to other types if specified.
         * @param m HeartBeatReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.HeartBeatReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this HeartBeatReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for HeartBeatReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a HeartBeatResp. */
    interface IHeartBeatResp {

        /** HeartBeatResp serverTime */
        serverTime?: (number|Long|null);
    }

    /** Represents a HeartBeatResp. */
    class HeartBeatResp implements IHeartBeatResp {

        /**
         * Constructs a new HeartBeatResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IHeartBeatResp);

        /** HeartBeatResp serverTime. */
        public serverTime: (number|Long);

        /**
         * Creates a new HeartBeatResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns HeartBeatResp instance
         */
        public static create(properties?: proto.IHeartBeatResp): proto.HeartBeatResp;

        /**
         * Encodes the specified HeartBeatResp message. Does not implicitly {@link proto.HeartBeatResp.verify|verify} messages.
         * @param m HeartBeatResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IHeartBeatResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified HeartBeatResp message, length delimited. Does not implicitly {@link proto.HeartBeatResp.verify|verify} messages.
         * @param message HeartBeatResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IHeartBeatResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a HeartBeatResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns HeartBeatResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.HeartBeatResp;

        /**
         * Decodes a HeartBeatResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns HeartBeatResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.HeartBeatResp;

        /**
         * Verifies a HeartBeatResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a HeartBeatResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns HeartBeatResp
         */
        public static fromObject(d: { [k: string]: any }): proto.HeartBeatResp;

        /**
         * Creates a plain object from a HeartBeatResp message. Also converts values to other types if specified.
         * @param m HeartBeatResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.HeartBeatResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this HeartBeatResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for HeartBeatResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an AccountLoginReq. */
    interface IAccountLoginReq {

        /** AccountLoginReq loginType */
        loginType?: (proto.LoginType|null);

        /** AccountLoginReq loginName */
        loginName?: (string|null);

        /** AccountLoginReq token */
        token?: (string|null);
    }

    /** Represents an AccountLoginReq. */
    class AccountLoginReq implements IAccountLoginReq {

        /**
         * Constructs a new AccountLoginReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IAccountLoginReq);

        /** AccountLoginReq loginType. */
        public loginType: proto.LoginType;

        /** AccountLoginReq loginName. */
        public loginName: string;

        /** AccountLoginReq token. */
        public token: string;

        /**
         * Creates a new AccountLoginReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns AccountLoginReq instance
         */
        public static create(properties?: proto.IAccountLoginReq): proto.AccountLoginReq;

        /**
         * Encodes the specified AccountLoginReq message. Does not implicitly {@link proto.AccountLoginReq.verify|verify} messages.
         * @param m AccountLoginReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IAccountLoginReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified AccountLoginReq message, length delimited. Does not implicitly {@link proto.AccountLoginReq.verify|verify} messages.
         * @param message AccountLoginReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IAccountLoginReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an AccountLoginReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns AccountLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.AccountLoginReq;

        /**
         * Decodes an AccountLoginReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns AccountLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.AccountLoginReq;

        /**
         * Verifies an AccountLoginReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates an AccountLoginReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns AccountLoginReq
         */
        public static fromObject(d: { [k: string]: any }): proto.AccountLoginReq;

        /**
         * Creates a plain object from an AccountLoginReq message. Also converts values to other types if specified.
         * @param m AccountLoginReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.AccountLoginReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this AccountLoginReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for AccountLoginReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an AccountLoginResp. */
    interface IAccountLoginResp {

        /** AccountLoginResp accountId */
        accountId?: (string|null);

        /** AccountLoginResp defaultSector */
        defaultSector?: (proto.ISectorInfo|null);
    }

    /** Represents an AccountLoginResp. */
    class AccountLoginResp implements IAccountLoginResp {

        /**
         * Constructs a new AccountLoginResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IAccountLoginResp);

        /** AccountLoginResp accountId. */
        public accountId: string;

        /** AccountLoginResp defaultSector. */
        public defaultSector?: (proto.ISectorInfo|null);

        /**
         * Creates a new AccountLoginResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns AccountLoginResp instance
         */
        public static create(properties?: proto.IAccountLoginResp): proto.AccountLoginResp;

        /**
         * Encodes the specified AccountLoginResp message. Does not implicitly {@link proto.AccountLoginResp.verify|verify} messages.
         * @param m AccountLoginResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IAccountLoginResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified AccountLoginResp message, length delimited. Does not implicitly {@link proto.AccountLoginResp.verify|verify} messages.
         * @param message AccountLoginResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IAccountLoginResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an AccountLoginResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns AccountLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.AccountLoginResp;

        /**
         * Decodes an AccountLoginResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns AccountLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.AccountLoginResp;

        /**
         * Verifies an AccountLoginResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates an AccountLoginResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns AccountLoginResp
         */
        public static fromObject(d: { [k: string]: any }): proto.AccountLoginResp;

        /**
         * Creates a plain object from an AccountLoginResp message. Also converts values to other types if specified.
         * @param m AccountLoginResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.AccountLoginResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this AccountLoginResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for AccountLoginResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a SectorListReq. */
    interface ISectorListReq {
    }

    /** Represents a SectorListReq. */
    class SectorListReq implements ISectorListReq {

        /**
         * Constructs a new SectorListReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.ISectorListReq);

        /**
         * Creates a new SectorListReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns SectorListReq instance
         */
        public static create(properties?: proto.ISectorListReq): proto.SectorListReq;

        /**
         * Encodes the specified SectorListReq message. Does not implicitly {@link proto.SectorListReq.verify|verify} messages.
         * @param m SectorListReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.ISectorListReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified SectorListReq message, length delimited. Does not implicitly {@link proto.SectorListReq.verify|verify} messages.
         * @param message SectorListReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.ISectorListReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a SectorListReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns SectorListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.SectorListReq;

        /**
         * Decodes a SectorListReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns SectorListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.SectorListReq;

        /**
         * Verifies a SectorListReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a SectorListReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns SectorListReq
         */
        public static fromObject(d: { [k: string]: any }): proto.SectorListReq;

        /**
         * Creates a plain object from a SectorListReq message. Also converts values to other types if specified.
         * @param m SectorListReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.SectorListReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this SectorListReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for SectorListReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a SectorListResp. */
    interface ISectorListResp {

        /** SectorListResp sectors */
        sectors?: (proto.ISectorInfo[]|null);
    }

    /** Represents a SectorListResp. */
    class SectorListResp implements ISectorListResp {

        /**
         * Constructs a new SectorListResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.ISectorListResp);

        /** SectorListResp sectors. */
        public sectors: proto.ISectorInfo[];

        /**
         * Creates a new SectorListResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns SectorListResp instance
         */
        public static create(properties?: proto.ISectorListResp): proto.SectorListResp;

        /**
         * Encodes the specified SectorListResp message. Does not implicitly {@link proto.SectorListResp.verify|verify} messages.
         * @param m SectorListResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.ISectorListResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified SectorListResp message, length delimited. Does not implicitly {@link proto.SectorListResp.verify|verify} messages.
         * @param message SectorListResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.ISectorListResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a SectorListResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns SectorListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.SectorListResp;

        /**
         * Decodes a SectorListResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns SectorListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.SectorListResp;

        /**
         * Verifies a SectorListResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a SectorListResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns SectorListResp
         */
        public static fromObject(d: { [k: string]: any }): proto.SectorListResp;

        /**
         * Creates a plain object from a SectorListResp message. Also converts values to other types if specified.
         * @param m SectorListResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.SectorListResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this SectorListResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for SectorListResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerLoginReq. */
    interface IPlayerLoginReq {

        /** PlayerLoginReq sectorId */
        sectorId?: (number|null);
    }

    /** Represents a PlayerLoginReq. */
    class PlayerLoginReq implements IPlayerLoginReq {

        /**
         * Constructs a new PlayerLoginReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerLoginReq);

        /** PlayerLoginReq sectorId. */
        public sectorId: number;

        /**
         * Creates a new PlayerLoginReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerLoginReq instance
         */
        public static create(properties?: proto.IPlayerLoginReq): proto.PlayerLoginReq;

        /**
         * Encodes the specified PlayerLoginReq message. Does not implicitly {@link proto.PlayerLoginReq.verify|verify} messages.
         * @param m PlayerLoginReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerLoginReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerLoginReq message, length delimited. Does not implicitly {@link proto.PlayerLoginReq.verify|verify} messages.
         * @param message PlayerLoginReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerLoginReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerLoginReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerLoginReq;

        /**
         * Decodes a PlayerLoginReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerLoginReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerLoginReq;

        /**
         * Verifies a PlayerLoginReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerLoginReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerLoginReq
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerLoginReq;

        /**
         * Creates a plain object from a PlayerLoginReq message. Also converts values to other types if specified.
         * @param m PlayerLoginReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerLoginReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerLoginReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerLoginReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerLoginResp. */
    interface IPlayerLoginResp {

        /** PlayerLoginResp code */
        code?: (proto.ErrorCode|null);

        /** PlayerLoginResp player */
        player?: (proto.IPlayerBrief|null);

        /** PlayerLoginResp sectorId */
        sectorId?: (number|null);

        /** PlayerLoginResp serverTime */
        serverTime?: (number|Long|null);
    }

    /** Represents a PlayerLoginResp. */
    class PlayerLoginResp implements IPlayerLoginResp {

        /**
         * Constructs a new PlayerLoginResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerLoginResp);

        /** PlayerLoginResp code. */
        public code: proto.ErrorCode;

        /** PlayerLoginResp player. */
        public player?: (proto.IPlayerBrief|null);

        /** PlayerLoginResp sectorId. */
        public sectorId: number;

        /** PlayerLoginResp serverTime. */
        public serverTime: (number|Long);

        /**
         * Creates a new PlayerLoginResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerLoginResp instance
         */
        public static create(properties?: proto.IPlayerLoginResp): proto.PlayerLoginResp;

        /**
         * Encodes the specified PlayerLoginResp message. Does not implicitly {@link proto.PlayerLoginResp.verify|verify} messages.
         * @param m PlayerLoginResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerLoginResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerLoginResp message, length delimited. Does not implicitly {@link proto.PlayerLoginResp.verify|verify} messages.
         * @param message PlayerLoginResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerLoginResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerLoginResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerLoginResp;

        /**
         * Decodes a PlayerLoginResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerLoginResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerLoginResp;

        /**
         * Verifies a PlayerLoginResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerLoginResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerLoginResp
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerLoginResp;

        /**
         * Creates a plain object from a PlayerLoginResp message. Also converts values to other types if specified.
         * @param m PlayerLoginResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerLoginResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerLoginResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerLoginResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GameTimeSyncPush. */
    interface IGameTimeSyncPush {

        /** GameTimeSyncPush serverTime */
        serverTime?: (number|Long|null);
    }

    /** Represents a GameTimeSyncPush. */
    class GameTimeSyncPush implements IGameTimeSyncPush {

        /**
         * Constructs a new GameTimeSyncPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IGameTimeSyncPush);

        /** GameTimeSyncPush serverTime. */
        public serverTime: (number|Long);

        /**
         * Creates a new GameTimeSyncPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GameTimeSyncPush instance
         */
        public static create(properties?: proto.IGameTimeSyncPush): proto.GameTimeSyncPush;

        /**
         * Encodes the specified GameTimeSyncPush message. Does not implicitly {@link proto.GameTimeSyncPush.verify|verify} messages.
         * @param m GameTimeSyncPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IGameTimeSyncPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GameTimeSyncPush message, length delimited. Does not implicitly {@link proto.GameTimeSyncPush.verify|verify} messages.
         * @param message GameTimeSyncPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IGameTimeSyncPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GameTimeSyncPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns GameTimeSyncPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.GameTimeSyncPush;

        /**
         * Decodes a GameTimeSyncPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GameTimeSyncPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.GameTimeSyncPush;

        /**
         * Verifies a GameTimeSyncPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a GameTimeSyncPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns GameTimeSyncPush
         */
        public static fromObject(d: { [k: string]: any }): proto.GameTimeSyncPush;

        /**
         * Creates a plain object from a GameTimeSyncPush message. Also converts values to other types if specified.
         * @param m GameTimeSyncPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.GameTimeSyncPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GameTimeSyncPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GameTimeSyncPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an AccountFailPush. */
    interface IAccountFailPush {

        /** AccountFailPush code */
        code?: (proto.ErrorCode|null);

        /** AccountFailPush message */
        message?: (string|null);
    }

    /** Represents an AccountFailPush. */
    class AccountFailPush implements IAccountFailPush {

        /**
         * Constructs a new AccountFailPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IAccountFailPush);

        /** AccountFailPush code. */
        public code: proto.ErrorCode;

        /** AccountFailPush message. */
        public message: string;

        /**
         * Creates a new AccountFailPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns AccountFailPush instance
         */
        public static create(properties?: proto.IAccountFailPush): proto.AccountFailPush;

        /**
         * Encodes the specified AccountFailPush message. Does not implicitly {@link proto.AccountFailPush.verify|verify} messages.
         * @param m AccountFailPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IAccountFailPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified AccountFailPush message, length delimited. Does not implicitly {@link proto.AccountFailPush.verify|verify} messages.
         * @param message AccountFailPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IAccountFailPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an AccountFailPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns AccountFailPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.AccountFailPush;

        /**
         * Decodes an AccountFailPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns AccountFailPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.AccountFailPush;

        /**
         * Verifies an AccountFailPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates an AccountFailPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns AccountFailPush
         */
        public static fromObject(d: { [k: string]: any }): proto.AccountFailPush;

        /**
         * Creates a plain object from an AccountFailPush message. Also converts values to other types if specified.
         * @param m AccountFailPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.AccountFailPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this AccountFailPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for AccountFailPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an AccountLogoutPush. */
    interface IAccountLogoutPush {

        /** AccountLogoutPush reason */
        reason?: (proto.LogoutReason|null);

        /** AccountLogoutPush message */
        message?: (string|null);
    }

    /** Represents an AccountLogoutPush. */
    class AccountLogoutPush implements IAccountLogoutPush {

        /**
         * Constructs a new AccountLogoutPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IAccountLogoutPush);

        /** AccountLogoutPush reason. */
        public reason: proto.LogoutReason;

        /** AccountLogoutPush message. */
        public message: string;

        /**
         * Creates a new AccountLogoutPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns AccountLogoutPush instance
         */
        public static create(properties?: proto.IAccountLogoutPush): proto.AccountLogoutPush;

        /**
         * Encodes the specified AccountLogoutPush message. Does not implicitly {@link proto.AccountLogoutPush.verify|verify} messages.
         * @param m AccountLogoutPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IAccountLogoutPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified AccountLogoutPush message, length delimited. Does not implicitly {@link proto.AccountLogoutPush.verify|verify} messages.
         * @param message AccountLogoutPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IAccountLogoutPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an AccountLogoutPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns AccountLogoutPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.AccountLogoutPush;

        /**
         * Decodes an AccountLogoutPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns AccountLogoutPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.AccountLogoutPush;

        /**
         * Verifies an AccountLogoutPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates an AccountLogoutPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns AccountLogoutPush
         */
        public static fromObject(d: { [k: string]: any }): proto.AccountLogoutPush;

        /**
         * Creates a plain object from an AccountLogoutPush message. Also converts values to other types if specified.
         * @param m AccountLogoutPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.AccountLogoutPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this AccountLogoutPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for AccountLogoutPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerLoginFinishPush. */
    interface IPlayerLoginFinishPush {

        /** PlayerLoginFinishPush playerId */
        playerId?: (number|Long|null);

        /** PlayerLoginFinishPush inRoom */
        inRoom?: (boolean|null);

        /** PlayerLoginFinishPush roomId */
        roomId?: (number|Long|null);
    }

    /** Represents a PlayerLoginFinishPush. */
    class PlayerLoginFinishPush implements IPlayerLoginFinishPush {

        /**
         * Constructs a new PlayerLoginFinishPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerLoginFinishPush);

        /** PlayerLoginFinishPush playerId. */
        public playerId: (number|Long);

        /** PlayerLoginFinishPush inRoom. */
        public inRoom: boolean;

        /** PlayerLoginFinishPush roomId. */
        public roomId: (number|Long);

        /**
         * Creates a new PlayerLoginFinishPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerLoginFinishPush instance
         */
        public static create(properties?: proto.IPlayerLoginFinishPush): proto.PlayerLoginFinishPush;

        /**
         * Encodes the specified PlayerLoginFinishPush message. Does not implicitly {@link proto.PlayerLoginFinishPush.verify|verify} messages.
         * @param m PlayerLoginFinishPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerLoginFinishPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerLoginFinishPush message, length delimited. Does not implicitly {@link proto.PlayerLoginFinishPush.verify|verify} messages.
         * @param message PlayerLoginFinishPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerLoginFinishPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerLoginFinishPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerLoginFinishPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerLoginFinishPush;

        /**
         * Decodes a PlayerLoginFinishPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerLoginFinishPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerLoginFinishPush;

        /**
         * Verifies a PlayerLoginFinishPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerLoginFinishPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerLoginFinishPush
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerLoginFinishPush;

        /**
         * Creates a plain object from a PlayerLoginFinishPush message. Also converts values to other types if specified.
         * @param m PlayerLoginFinishPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerLoginFinishPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerLoginFinishPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerLoginFinishPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerDayChangedPush. */
    interface IPlayerDayChangedPush {

        /** PlayerDayChangedPush serverTime */
        serverTime?: (number|Long|null);

        /** PlayerDayChangedPush player */
        player?: (proto.IPlayerBrief|null);
    }

    /** Represents a PlayerDayChangedPush. */
    class PlayerDayChangedPush implements IPlayerDayChangedPush {

        /**
         * Constructs a new PlayerDayChangedPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerDayChangedPush);

        /** PlayerDayChangedPush serverTime. */
        public serverTime: (number|Long);

        /** PlayerDayChangedPush player. */
        public player?: (proto.IPlayerBrief|null);

        /**
         * Creates a new PlayerDayChangedPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerDayChangedPush instance
         */
        public static create(properties?: proto.IPlayerDayChangedPush): proto.PlayerDayChangedPush;

        /**
         * Encodes the specified PlayerDayChangedPush message. Does not implicitly {@link proto.PlayerDayChangedPush.verify|verify} messages.
         * @param m PlayerDayChangedPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerDayChangedPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerDayChangedPush message, length delimited. Does not implicitly {@link proto.PlayerDayChangedPush.verify|verify} messages.
         * @param message PlayerDayChangedPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerDayChangedPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerDayChangedPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerDayChangedPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerDayChangedPush;

        /**
         * Decodes a PlayerDayChangedPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerDayChangedPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerDayChangedPush;

        /**
         * Verifies a PlayerDayChangedPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerDayChangedPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerDayChangedPush
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerDayChangedPush;

        /**
         * Creates a plain object from a PlayerDayChangedPush message. Also converts values to other types if specified.
         * @param m PlayerDayChangedPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerDayChangedPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerDayChangedPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerDayChangedPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a PlayerInfoPush. */
    interface IPlayerInfoPush {

        /** PlayerInfoPush player */
        player?: (proto.IPlayerBrief|null);
    }

    /** Represents a PlayerInfoPush. */
    class PlayerInfoPush implements IPlayerInfoPush {

        /**
         * Constructs a new PlayerInfoPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IPlayerInfoPush);

        /** PlayerInfoPush player. */
        public player?: (proto.IPlayerBrief|null);

        /**
         * Creates a new PlayerInfoPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns PlayerInfoPush instance
         */
        public static create(properties?: proto.IPlayerInfoPush): proto.PlayerInfoPush;

        /**
         * Encodes the specified PlayerInfoPush message. Does not implicitly {@link proto.PlayerInfoPush.verify|verify} messages.
         * @param m PlayerInfoPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IPlayerInfoPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified PlayerInfoPush message, length delimited. Does not implicitly {@link proto.PlayerInfoPush.verify|verify} messages.
         * @param message PlayerInfoPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IPlayerInfoPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a PlayerInfoPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns PlayerInfoPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.PlayerInfoPush;

        /**
         * Decodes a PlayerInfoPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns PlayerInfoPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.PlayerInfoPush;

        /**
         * Verifies a PlayerInfoPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a PlayerInfoPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns PlayerInfoPush
         */
        public static fromObject(d: { [k: string]: any }): proto.PlayerInfoPush;

        /**
         * Creates a plain object from a PlayerInfoPush message. Also converts values to other types if specified.
         * @param m PlayerInfoPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.PlayerInfoPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this PlayerInfoPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for PlayerInfoPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** LogoutReason enum. */
    enum LogoutReason {
        LogoutNormal = 0,
        LogoutOtherLogin = 1,
        LogoutServerShutdown = 2,
        LogoutTimeout = 3
    }

    /** Properties of a RankListReq. */
    interface IRankListReq {

        /** RankListReq topN */
        topN?: (number|null);

        /** RankListReq rankType */
        rankType?: (proto.RankType|null);
    }

    /** Represents a RankListReq. */
    class RankListReq implements IRankListReq {

        /**
         * Constructs a new RankListReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IRankListReq);

        /** RankListReq topN. */
        public topN: number;

        /** RankListReq rankType. */
        public rankType: proto.RankType;

        /**
         * Creates a new RankListReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns RankListReq instance
         */
        public static create(properties?: proto.IRankListReq): proto.RankListReq;

        /**
         * Encodes the specified RankListReq message. Does not implicitly {@link proto.RankListReq.verify|verify} messages.
         * @param m RankListReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IRankListReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified RankListReq message, length delimited. Does not implicitly {@link proto.RankListReq.verify|verify} messages.
         * @param message RankListReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IRankListReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a RankListReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns RankListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.RankListReq;

        /**
         * Decodes a RankListReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns RankListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.RankListReq;

        /**
         * Verifies a RankListReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a RankListReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns RankListReq
         */
        public static fromObject(d: { [k: string]: any }): proto.RankListReq;

        /**
         * Creates a plain object from a RankListReq message. Also converts values to other types if specified.
         * @param m RankListReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.RankListReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this RankListReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for RankListReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a RankListResp. */
    interface IRankListResp {

        /** RankListResp code */
        code?: (proto.ErrorCode|null);

        /** RankListResp rankType */
        rankType?: (proto.RankType|null);

        /** RankListResp entries */
        entries?: (proto.IRankEntry[]|null);

        /** RankListResp myRank */
        myRank?: (number|null);

        /** RankListResp myScore */
        myScore?: (number|Long|null);
    }

    /** Represents a RankListResp. */
    class RankListResp implements IRankListResp {

        /**
         * Constructs a new RankListResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IRankListResp);

        /** RankListResp code. */
        public code: proto.ErrorCode;

        /** RankListResp rankType. */
        public rankType: proto.RankType;

        /** RankListResp entries. */
        public entries: proto.IRankEntry[];

        /** RankListResp myRank. */
        public myRank: number;

        /** RankListResp myScore. */
        public myScore: (number|Long);

        /**
         * Creates a new RankListResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns RankListResp instance
         */
        public static create(properties?: proto.IRankListResp): proto.RankListResp;

        /**
         * Encodes the specified RankListResp message. Does not implicitly {@link proto.RankListResp.verify|verify} messages.
         * @param m RankListResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IRankListResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified RankListResp message, length delimited. Does not implicitly {@link proto.RankListResp.verify|verify} messages.
         * @param message RankListResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IRankListResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a RankListResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns RankListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.RankListResp;

        /**
         * Decodes a RankListResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns RankListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.RankListResp;

        /**
         * Verifies a RankListResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a RankListResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns RankListResp
         */
        public static fromObject(d: { [k: string]: any }): proto.RankListResp;

        /**
         * Creates a plain object from a RankListResp message. Also converts values to other types if specified.
         * @param m RankListResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.RankListResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this RankListResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for RankListResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** RankType enum. */
    enum RankType {
        RankUnknown = 0,
        RankScore = 1,
        RankBeans = 2
    }

    /** Properties of a RankEntry. */
    interface IRankEntry {

        /** RankEntry rank */
        rank?: (number|null);

        /** RankEntry playerId */
        playerId?: (number|Long|null);

        /** RankEntry nickname */
        nickname?: (string|null);

        /** RankEntry score */
        score?: (number|Long|null);
    }

    /** Represents a RankEntry. */
    class RankEntry implements IRankEntry {

        /**
         * Constructs a new RankEntry.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IRankEntry);

        /** RankEntry rank. */
        public rank: number;

        /** RankEntry playerId. */
        public playerId: (number|Long);

        /** RankEntry nickname. */
        public nickname: string;

        /** RankEntry score. */
        public score: (number|Long);

        /**
         * Creates a new RankEntry instance using the specified properties.
         * @param [properties] Properties to set
         * @returns RankEntry instance
         */
        public static create(properties?: proto.IRankEntry): proto.RankEntry;

        /**
         * Encodes the specified RankEntry message. Does not implicitly {@link proto.RankEntry.verify|verify} messages.
         * @param m RankEntry message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IRankEntry, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified RankEntry message, length delimited. Does not implicitly {@link proto.RankEntry.verify|verify} messages.
         * @param message RankEntry message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IRankEntry, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a RankEntry message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns RankEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.RankEntry;

        /**
         * Decodes a RankEntry message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns RankEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.RankEntry;

        /**
         * Verifies a RankEntry message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a RankEntry message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns RankEntry
         */
        public static fromObject(d: { [k: string]: any }): proto.RankEntry;

        /**
         * Creates a plain object from a RankEntry message. Also converts values to other types if specified.
         * @param m RankEntry
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.RankEntry, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this RankEntry to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for RankEntry
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopListReq. */
    interface IShopListReq {
    }

    /** Represents a ShopListReq. */
    class ShopListReq implements IShopListReq {

        /**
         * Constructs a new ShopListReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopListReq);

        /**
         * Creates a new ShopListReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopListReq instance
         */
        public static create(properties?: proto.IShopListReq): proto.ShopListReq;

        /**
         * Encodes the specified ShopListReq message. Does not implicitly {@link proto.ShopListReq.verify|verify} messages.
         * @param m ShopListReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopListReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopListReq message, length delimited. Does not implicitly {@link proto.ShopListReq.verify|verify} messages.
         * @param message ShopListReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopListReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopListReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopListReq;

        /**
         * Decodes a ShopListReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopListReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopListReq;

        /**
         * Verifies a ShopListReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopListReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopListReq
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopListReq;

        /**
         * Creates a plain object from a ShopListReq message. Also converts values to other types if specified.
         * @param m ShopListReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopListReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopListReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopListReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopListResp. */
    interface IShopListResp {

        /** ShopListResp code */
        code?: (proto.ErrorCode|null);

        /** ShopListResp shelf */
        shelf?: (proto.IShopShelf|null);
    }

    /** Represents a ShopListResp. */
    class ShopListResp implements IShopListResp {

        /**
         * Constructs a new ShopListResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopListResp);

        /** ShopListResp code. */
        public code: proto.ErrorCode;

        /** ShopListResp shelf. */
        public shelf?: (proto.IShopShelf|null);

        /**
         * Creates a new ShopListResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopListResp instance
         */
        public static create(properties?: proto.IShopListResp): proto.ShopListResp;

        /**
         * Encodes the specified ShopListResp message. Does not implicitly {@link proto.ShopListResp.verify|verify} messages.
         * @param m ShopListResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopListResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopListResp message, length delimited. Does not implicitly {@link proto.ShopListResp.verify|verify} messages.
         * @param message ShopListResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopListResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopListResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopListResp;

        /**
         * Decodes a ShopListResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopListResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopListResp;

        /**
         * Verifies a ShopListResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopListResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopListResp
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopListResp;

        /**
         * Creates a plain object from a ShopListResp message. Also converts values to other types if specified.
         * @param m ShopListResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopListResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopListResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopListResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopBuyReq. */
    interface IShopBuyReq {

        /** ShopBuyReq shopId */
        shopId?: (number|null);

        /** ShopBuyReq day */
        day?: (string|null);

        /** ShopBuyReq purchased */
        purchased?: (number|null);

        /** ShopBuyReq priceFen */
        priceFen?: (number|null);

        /** ShopBuyReq beans */
        beans?: (number|Long|null);
    }

    /** Represents a ShopBuyReq. */
    class ShopBuyReq implements IShopBuyReq {

        /**
         * Constructs a new ShopBuyReq.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopBuyReq);

        /** ShopBuyReq shopId. */
        public shopId: number;

        /** ShopBuyReq day. */
        public day: string;

        /** ShopBuyReq purchased. */
        public purchased: number;

        /** ShopBuyReq priceFen. */
        public priceFen: number;

        /** ShopBuyReq beans. */
        public beans: (number|Long);

        /**
         * Creates a new ShopBuyReq instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopBuyReq instance
         */
        public static create(properties?: proto.IShopBuyReq): proto.ShopBuyReq;

        /**
         * Encodes the specified ShopBuyReq message. Does not implicitly {@link proto.ShopBuyReq.verify|verify} messages.
         * @param m ShopBuyReq message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopBuyReq, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopBuyReq message, length delimited. Does not implicitly {@link proto.ShopBuyReq.verify|verify} messages.
         * @param message ShopBuyReq message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopBuyReq, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopBuyReq message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopBuyReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopBuyReq;

        /**
         * Decodes a ShopBuyReq message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopBuyReq
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopBuyReq;

        /**
         * Verifies a ShopBuyReq message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopBuyReq message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopBuyReq
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopBuyReq;

        /**
         * Creates a plain object from a ShopBuyReq message. Also converts values to other types if specified.
         * @param m ShopBuyReq
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopBuyReq, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopBuyReq to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopBuyReq
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopBuyResp. */
    interface IShopBuyResp {

        /** ShopBuyResp code */
        code?: (proto.ErrorCode|null);

        /** ShopBuyResp shelf */
        shelf?: (proto.IShopShelf|null);

        /** ShopBuyResp addedBeans */
        addedBeans?: (number|Long|null);
    }

    /** Represents a ShopBuyResp. */
    class ShopBuyResp implements IShopBuyResp {

        /**
         * Constructs a new ShopBuyResp.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopBuyResp);

        /** ShopBuyResp code. */
        public code: proto.ErrorCode;

        /** ShopBuyResp shelf. */
        public shelf?: (proto.IShopShelf|null);

        /** ShopBuyResp addedBeans. */
        public addedBeans: (number|Long);

        /**
         * Creates a new ShopBuyResp instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopBuyResp instance
         */
        public static create(properties?: proto.IShopBuyResp): proto.ShopBuyResp;

        /**
         * Encodes the specified ShopBuyResp message. Does not implicitly {@link proto.ShopBuyResp.verify|verify} messages.
         * @param m ShopBuyResp message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopBuyResp, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopBuyResp message, length delimited. Does not implicitly {@link proto.ShopBuyResp.verify|verify} messages.
         * @param message ShopBuyResp message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopBuyResp, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopBuyResp message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopBuyResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopBuyResp;

        /**
         * Decodes a ShopBuyResp message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopBuyResp
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopBuyResp;

        /**
         * Verifies a ShopBuyResp message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopBuyResp message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopBuyResp
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopBuyResp;

        /**
         * Creates a plain object from a ShopBuyResp message. Also converts values to other types if specified.
         * @param m ShopBuyResp
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopBuyResp, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopBuyResp to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopBuyResp
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopShelfPush. */
    interface IShopShelfPush {

        /** ShopShelfPush shelf */
        shelf?: (proto.IShopShelf|null);
    }

    /** Represents a ShopShelfPush. */
    class ShopShelfPush implements IShopShelfPush {

        /**
         * Constructs a new ShopShelfPush.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopShelfPush);

        /** ShopShelfPush shelf. */
        public shelf?: (proto.IShopShelf|null);

        /**
         * Creates a new ShopShelfPush instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopShelfPush instance
         */
        public static create(properties?: proto.IShopShelfPush): proto.ShopShelfPush;

        /**
         * Encodes the specified ShopShelfPush message. Does not implicitly {@link proto.ShopShelfPush.verify|verify} messages.
         * @param m ShopShelfPush message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopShelfPush, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopShelfPush message, length delimited. Does not implicitly {@link proto.ShopShelfPush.verify|verify} messages.
         * @param message ShopShelfPush message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopShelfPush, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopShelfPush message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopShelfPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopShelfPush;

        /**
         * Decodes a ShopShelfPush message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopShelfPush
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopShelfPush;

        /**
         * Verifies a ShopShelfPush message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopShelfPush message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopShelfPush
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopShelfPush;

        /**
         * Creates a plain object from a ShopShelfPush message. Also converts values to other types if specified.
         * @param m ShopShelfPush
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopShelfPush, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopShelfPush to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopShelfPush
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopShelf. */
    interface IShopShelf {

        /** ShopShelf day */
        day?: (string|null);

        /** ShopShelf items */
        items?: (proto.IShopItem[]|null);
    }

    /** Represents a ShopShelf. */
    class ShopShelf implements IShopShelf {

        /**
         * Constructs a new ShopShelf.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopShelf);

        /** ShopShelf day. */
        public day: string;

        /** ShopShelf items. */
        public items: proto.IShopItem[];

        /**
         * Creates a new ShopShelf instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopShelf instance
         */
        public static create(properties?: proto.IShopShelf): proto.ShopShelf;

        /**
         * Encodes the specified ShopShelf message. Does not implicitly {@link proto.ShopShelf.verify|verify} messages.
         * @param m ShopShelf message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopShelf, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopShelf message, length delimited. Does not implicitly {@link proto.ShopShelf.verify|verify} messages.
         * @param message ShopShelf message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopShelf, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopShelf message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopShelf
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopShelf;

        /**
         * Decodes a ShopShelf message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopShelf
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopShelf;

        /**
         * Verifies a ShopShelf message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopShelf message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopShelf
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopShelf;

        /**
         * Creates a plain object from a ShopShelf message. Also converts values to other types if specified.
         * @param m ShopShelf
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopShelf, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopShelf to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopShelf
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a ShopItem. */
    interface IShopItem {

        /** ShopItem shopId */
        shopId?: (number|null);

        /** ShopItem name */
        name?: (string|null);

        /** ShopItem priceFen */
        priceFen?: (number|null);

        /** ShopItem beans */
        beans?: (number|Long|null);

        /** ShopItem dailyLimit */
        dailyLimit?: (number|null);

        /** ShopItem purchased */
        purchased?: (number|null);

        /** ShopItem iconKey */
        iconKey?: (string|null);
    }

    /** Represents a ShopItem. */
    class ShopItem implements IShopItem {

        /**
         * Constructs a new ShopItem.
         * @param [p] Properties to set
         */
        constructor(p?: proto.IShopItem);

        /** ShopItem shopId. */
        public shopId: number;

        /** ShopItem name. */
        public name: string;

        /** ShopItem priceFen. */
        public priceFen: number;

        /** ShopItem beans. */
        public beans: (number|Long);

        /** ShopItem dailyLimit. */
        public dailyLimit: number;

        /** ShopItem purchased. */
        public purchased: number;

        /** ShopItem iconKey. */
        public iconKey: string;

        /**
         * Creates a new ShopItem instance using the specified properties.
         * @param [properties] Properties to set
         * @returns ShopItem instance
         */
        public static create(properties?: proto.IShopItem): proto.ShopItem;

        /**
         * Encodes the specified ShopItem message. Does not implicitly {@link proto.ShopItem.verify|verify} messages.
         * @param m ShopItem message or plain object to encode
         * @param [w] Writer to encode to
         * @returns Writer
         */
        public static encode(m: proto.IShopItem, w?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified ShopItem message, length delimited. Does not implicitly {@link proto.ShopItem.verify|verify} messages.
         * @param message ShopItem message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: proto.IShopItem, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a ShopItem message from the specified reader or buffer.
         * @param r Reader or buffer to decode from
         * @param [l] Message length if known beforehand
         * @returns ShopItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.ShopItem;

        /**
         * Decodes a ShopItem message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns ShopItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): proto.ShopItem;

        /**
         * Verifies a ShopItem message.
         * @param m Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(m: { [k: string]: any }): (string|null);

        /**
         * Creates a ShopItem message from a plain object. Also converts values to their respective internal types.
         * @param d Plain object
         * @returns ShopItem
         */
        public static fromObject(d: { [k: string]: any }): proto.ShopItem;

        /**
         * Creates a plain object from a ShopItem message. Also converts values to other types if specified.
         * @param m ShopItem
         * @param [o] Conversion options
         * @returns Plain object
         */
        public static toObject(m: proto.ShopItem, o?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this ShopItem to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for ShopItem
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }
}
