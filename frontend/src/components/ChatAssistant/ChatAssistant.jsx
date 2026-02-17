import React, { useEffect, useState } from "react";
import { ROLES } from "../../constants/AppConstant";
import assistantImg from "../../assets/ai-assistant.png";
import userImg from "../../assets/user.jpg";
import SendIcon from "@mui/icons-material/Send";
import { formatSeconds, getCurrentTime, getRandomId } from "../../util/date";
import { isStringEmpty } from "../../util/string";
import "./ChatAssistant.css";

function ChatAssistant({ mediaTranscription, handleJumpButtonClick }) {
  const [chats, setChats] = useState([
    {
      id: getRandomId(),
      role: ROLES.ASSISTANT,
      message:
        "Hi, Welcome to Smart Transcript Catalyst! Your friendly assistant for transcripts. Ask any question, or effortlessly discover any information from your media content.",
      time: getCurrentTime(),
    },
  ]);
  const [userMessage, setUserMessage] = useState("");

  useEffect(() => {
    let div = document.getElementById("chat-messages");
    div.lastElementChild.scrollIntoView({
      behavior: "smooth",
      block: "end",
      inline: "nearest",
    });
  }, [chats]);

  const addMessageToChats = (role, message) => {
    if (isStringEmpty(message)) return;
    const chat = {
      id: getRandomId(),
      role: role,
      message,
      time: getCurrentTime(),
    };
    setChats((chats) => [...chats, chat]);
    setUserMessage("");
    fetchAssistanceResponse(message, mediaTranscription);
  };

  const fetchAssistanceResponse = (message, mediaTranscription) => {
    if (mediaTranscription.length) {
      const bodyPayload = {
        transcript: mediaTranscription.join(" "),
        query: message,
      };
      fetch("http://localhost:8080/open-ai/v1/fetchAssistanceResponse", {
        method: "POST",
        body: JSON.stringify(bodyPayload),
        headers: {
          Accept: "application/json, text/plain",
          "Content-Type": "application/json;charset=UTF-8",
        },
      })
        .then((res) => res.json())
        .then(res => res.openAIResponse)
        .then((result) => {
          if (typeof result === "string") {
            try{
              let messages = JSON.parse(result);
              let refMessage = '';
              messages?.map(message => {
                refMessage += `${message.answer} __REF__ ${message.ref}. __EOF__`;
              });
              const chat = {
                id: getRandomId(),
                role: ROLES.ASSISTANT,
                message: refMessage,
                time: getCurrentTime(),
              };
              setChats((chats) => [...chats, chat]);
            } catch {
              const chat = {
                id: getRandomId(),
                role: ROLES.ASSISTANT,
                message: result,
                time: getCurrentTime(),
              };
              setChats((chats) => [...chats, chat]);
            }
          }
        });
    }
  };

  const splitRefFromMessage = (chatMessage) => {
    if(chatMessage.includes(" __REF__ ")){
      return chatMessage.split("__EOF__").map(msg => {
        const [message, ref] = msg.split(" __REF__ ");
        if(!message) return;
        return <strong>
          {message} {" "} {!isNaN(ref) && <span style={{color: '#3f3fdd', cursor: 'pointer'}} onClick={() => handleJumpButtonClick(ref)}>Ref: {formatSeconds(ref)} </span>}
        </strong>
      });
    } return <strong>{chatMessage}</strong>;
  }
  return (
    <div className="content-chat">
      <div className="content-chat-message-user active">
        <div className="head-chat-message-user">
          <img src={assistantImg} alt="Assistant logo" />
          <div className="message-user-profile">
            <p className="mt-1 mb-1 text-white">
              <strong className="assistant-label">Transcript Assistant</strong>
            </p>
          </div>
        </div>
        <div id="chat-messages" className="body-chat-message-user">
          {chats?.map((chat) => (
            <div key={chat.id}>
              {chat.role === ROLES.ASSISTANT ? (
                <div className="message-user-left">
                  <div className="message-user-left-img">
                    <img src={assistantImg} alt="Assistant logo" />
                    <p className="mt-0 mb-0">
                      <strong>Assistant</strong>
                    </p>
                    <small>{chat.time}</small>
                  </div>
                  <div className="message-user-left-text">
                    {splitRefFromMessage(chat.message)}
                  </div>
                </div>
              ) : (
                <div className="message-user-right">
                  <div className="message-user-right-img">
                    <small>{chat.time}</small>
                    <p className="mt-0 mb-0">
                      <strong>User</strong>
                    </p>
                    <img src={userImg} alt="User logo" />
                  </div>
                  <div className="message-user-right-text">
                    <strong>{chat.message}</strong>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="footer-chat-message-user">
          <div className="message-user-send">
            <input
              type="text"
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter")
                  addMessageToChats(ROLES.USER, userMessage);
              }}
              placeholder="Type here..."
            />
          </div>
          <button
            type="button"
            onClick={() => addMessageToChats(ROLES.USER, userMessage)}
          >
            <SendIcon
              sx={{
                display: "flex",
                marginLeft: "3px",
              }}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatAssistant;
