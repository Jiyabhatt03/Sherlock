import { useState, useRef, useEffect } from "react";
import "./ConsultSherlock.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserSecret } from "@fortawesome/free-solid-svg-icons";


const SHERLOCK_AVATAR = <FontAwesomeIcon icon={faUserSecret} />;

const GREET = {
    id: "greet",
    role: "sherlock",
    text: "I am Sherlock — AI detective and cyber analyst. Present your evidence, describe your situation, or simply ask.",
    time: new Date(),
};






function formatTime(date) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function TypingDots() {
    return (
        <div className="typing-bubble">
            <div className="avatar-sm">{SHERLOCK_AVATAR}</div>
            <div className="bubble bubble-sherlock typing-dots-wrap">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
            </div>
        </div>
    );
}

function Message({ msg }) {
    const isSherlock = msg.role === "sherlock";
    return (
        <div className={`msg-row ${isSherlock ? "msg-left" : "msg-right"}`}>
            {isSherlock && <div className="avatar-sm">{SHERLOCK_AVATAR}</div>}

            <div className="bubble-col">
                <div className={`bubble ${isSherlock ? "bubble-sherlock" : "bubble-user"} ${msg.caseClose ? "case-close" : ""}`}>
                    {msg.caseClose && <div className="case-close-badge">📁 Case Closed</div>}
                    <span className="bubble-text">{msg.text}</span>
                </div>
                <div className={`msg-time ${isSherlock ? "" : "time-right"}`}>
                    {formatTime(msg.time)}
                </div>
            </div>
        </div>
    );
}

export default function ConsultSherlock({

    user,

    guestMode

}) {
    const [messages, setMessages] = useState([GREET]);
    const [chatHistory, setChatHistory] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const inputRef = useRef(null);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [isClosed, setIsClosed] = useState(false);
    const bottomRef = useRef(null);
    const GUEST_LIMIT = 5;

    const [guestCount, setGuestCount] = useState(0);

    useEffect(() => {
        loadHistory();
    }, [user, guestMode]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);
    const sendMessage = async () => {
        if (guestMode && guestCount >= GUEST_LIMIT) {

            setMessages(prev => [
                ...prev,
                {
                    id: Date.now(),
                    role: "sherlock",
                    text:
                        "🔒 Guest investigation limit reached.\n\nPlease create a Detective account to continue chatting and save your investigations.",
                    time: new Date()
                }
            ]);

            setGuestCount(prev => prev + 1);

            return;
        }


        const text = input.trim();

        if (!text || isTyping || isClosed) return;

        const userMsg = {

            id: Date.now(),

            role: "user",

            text,

            time: new Date()

        };




        // Show user's message immediately
        setMessages(prev => [...prev, userMsg]);

        setInput("");

        setIsTyping(true);

        try {

            const res = await fetch(

                "http://localhost:8000/consult",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        text: userMsg.text

                    })

                }

            );

            const data = await res.json();
            console.log("Backend Response:", data);

            const sherlockMsg = {

                id: Date.now() + 1,

                role: "sherlock",

                text: data.reply,

                time: new Date()

            };

            const finalMessages = [...messages, userMsg, sherlockMsg];

            setMessages(finalMessages);
            if (guestMode) {
                setGuestCount(prev => prev + 1);
            }

            if (!guestMode && user) {

                const saveResponse = await fetch(
                    "http://localhost:8000/consult/save",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            user_id: user.id,
                            title: userMsg.text.substring(0, 40),
                            messages: finalMessages
                        })
                    }
                );

                if (!saveResponse.ok) {
                    console.log(await saveResponse.text());
                }

                loadHistory();

            }

        }

        catch (error) {

            console.error(error);

            setMessages(prev => [

                ...prev,

                {

                    id: Date.now(),

                    role: "sherlock",

                    text: "The connection to my network has been severed. Try again, Watson.",

                    time: new Date()

                }

            ]);

        }

        finally {

            setIsTyping(false);

        }

    };



    const handleKey = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const resetCase = () => {
        setGuestCount(0);
        setMessages([GREET]);
        setIsClosed(false);
        setInput("");
        setTimeout(() => inputRef.current?.focus(), 100);
    };
    const loadHistory = async () => {



        if (guestMode || !user || !user.id) {
            setChatHistory([]);
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:8000/consult/history/${user.id}`
            );

            const data = await response.json();

            setChatHistory(Array.isArray(data) ? data : []);

        } catch (err) {

            console.error(err);
            setChatHistory([]);

        }

    };
    return (
        <div className="consult-page">

            <div className="case-history">

                <div className="case-header">

                    <div className="case-title">

                        <i className="ti ti-folder-open" />

                        <span>Case Files</span>

                    </div>

                    <div className="case-subtitle">

                        Previous Sherlock Investigations

                    </div>

                    <div className="case-search">

                        <input

                            type="text"

                            placeholder="Search investigation..."

                        />

                    </div>

                    <button

                        className="new-case-btn"

                        onClick={async () => {

                            if (!guestMode && user && messages.length > 1) {

                                await fetch(

                                    "http://localhost:8000/consult/save",

                                    {

                                        method: "POST",

                                        headers: {

                                            "Content-Type": "application/json"

                                        },

                                        body: JSON.stringify({

                                            user_id: user.id,

                                            title:

                                                messages[1]?.text.substring(0, 40) ||

                                                "New Investigation",

                                            messages

                                        })

                                    }

                                );

                                loadHistory();

                            }

                            setMessages([GREET]);

                            setSelectedChat(null);

                        }}

                    >

                        <i className="ti ti-plus" />

                        &nbsp; New Investigation

                    </button>

                </div>

                <div className="case-list">

                    {

                        chatHistory.length === 0 ?

                            <div className="case-empty">

                                <i

                                    className="ti ti-folder"

                                    style={{

                                        fontSize: 42,

                                        color: "var(--accent)"

                                    }}

                                />

                                <br /><br />

                                No investigations yet.

                            </div>

                            :

                            chatHistory.map(chat => (

                                <div

                                    key={chat.id}

                                    className={`case-item ${selectedChat === chat.id ? "active" : ""}`}

                                    onClick={() => {

                                        setSelectedChat(chat.id);

                                        const loadedMessages = JSON.parse(chat.messages).map(msg => ({

                                            ...msg,

                                            time: new Date(msg.time)

                                        }));

                                        setMessages(loadedMessages);

                                    }}

                                >

                                    <div className="case-name">

                                        <i

                                            className="ti ti-file-description"

                                            style={{

                                                color: "var(--accent)",

                                                marginRight: 8

                                            }}

                                        />

                                        {chat.title}

                                    </div>

                                    <div className="case-date">

                                        {new Date(chat.created_at).toLocaleString()}

                                    </div>

                                    <button

                                        className="delete-case"

                                        onClick={async (e) => {

                                            e.stopPropagation();

                                            await fetch(

                                                `http://localhost:8000/consult/delete/${chat.id}`,

                                                {

                                                    method: "DELETE"

                                                }

                                            );

                                            loadHistory();

                                        }}

                                    >

                                        <i className="ti ti-trash" />

                                    </button>

                                </div>

                            ))

                    }

                </div>

            </div>





            <div className="consult-wrap">
                {/* Chat header */}
                <div className="chat-header">
                    <div className="chat-header-left">
                        <div className="sherlock-avatar-lg">{SHERLOCK_AVATAR}</div>
                        <div>
                            <div className="sherlock-name">Sherlock</div>
                            <div className={`sherlock-status ${isClosed ? "status-closed" : "status-online"}`}>
                                <span className={`status-dot ${isClosed ? "dot-closed" : "dot-online"}`} />
                                {isClosed ? "Case closed" : isTyping ? "Sherlock is investigating..." : "Online · Ready for your case"}
                            </div>
                        </div>
                    </div>
                    <div className="chat-header-right">

                        {isClosed && (
                            <button className="btn-new-case" onClick={resetCase}>
                                <i className="ti ti-plus" /> New Case
                            </button>
                        )}
                        <div className="case-id">Case #{Math.floor(1000 + messages.length * 7)}</div>
                    </div>
                </div>

                {/* Messages */}
                <div className="chat-body">
                    {messages.map((msg) => (
                        <Message key={msg.id} msg={msg} />
                    ))}
                    {isTyping && <TypingDots />}
                    <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className={`chat-input-wrap ${isClosed ? "input-disabled" : ""}`}>
                    <textarea
                        ref={inputRef}
                        className="chat-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKey}
                        placeholder={isClosed ? "Case is closed. Start a new case above." : "Describe the evidence, paste suspicious text, ask anything…"}
                        rows={2}
                        disabled={guestMode && guestCount > GUEST_LIMIT}
                    />
                    <button
                        className="send-btn"
                        onClick={sendMessage}
                        disabled={
                            !input.trim() ||
                            isTyping ||
                            isClosed ||
                            (guestMode && guestCount >= GUEST_LIMIT)
                        }
                    >
                        <i className="ti ti-send" />
                    </button>
                </div>

                <div className="chat-hint">
                    Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line
                </div>

            </div>

        </div >

    );
}
