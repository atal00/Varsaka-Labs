document.addEventListener("DOMContentLoaded", () => {
  // 1. Inject Chatbot HTML
  const chatHTML = `
    <button class="chatbot-toggler" aria-label="Open Chat"><div class="animated-bot">🤖</div></button>
    <div class="chatbot-window">
      <div class="chat-header">
        <span>🤖 Varsaka Assistant</span>
        <button class="close-chat" aria-label="Close">✕</button>
      </div>
      <div class="chat-body" id="chatBody">
        <div class="message bot-message">Hi there! 👋 I'm the Varsaka Labs assistant. How can I help you today?</div>
        <div class="chat-options" id="chatOptions">
          <button class="chat-opt" data-reply="We specialize in Quality Engineering! We offer Functional Testing, Automation Testing, Performance Testing, Security Testing, and AI-Powered Testing.">What services do you offer?</button>
          <button class="chat-opt" data-reply="You can email us at info@varsaka.com, or simply fill out the contact form on our homepage.">How can I contact you?</button>
          <button class="chat-opt" data-action="meet">Book a Meeting / Talk to Human</button>
        </div>
      </div>
      <div class="chat-footer">
        <input type="text" class="chat-input" id="chatInput" placeholder="Type your message...">
        <button class="chat-send-btn" id="chatSendBtn" aria-label="Send">➤</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", chatHTML);

  // 2. Chatbot Logic
  const toggler = document.querySelector(".chatbot-toggler");
  const windowEl = document.querySelector(".chatbot-window");
  const closeBtn = document.querySelector(".close-chat");
  const chatBody = document.getElementById("chatBody");
  const chatOptions = document.getElementById("chatOptions");
  const chatInput = document.getElementById("chatInput");
  const chatSendBtn = document.getElementById("chatSendBtn");

  const botIconHTML = '<div class="animated-bot">🤖</div>';

  let isLeadMode = false;
  let userContext = "";

  toggler.addEventListener("click", () => {
    windowEl.classList.toggle("active");
    toggler.innerHTML = windowEl.classList.contains("active") ? "✕" : botIconHTML;
  });

  closeBtn.addEventListener("click", () => {
    windowEl.classList.remove("active");
    toggler.innerHTML = botIconHTML;
  });

  function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = `message ${sender}-message`;
    div.textContent = text;
    chatBody.insertBefore(div, chatOptions); // keep options at the bottom
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function botReply(text) {
    setTimeout(() => {
      addMessage(text, "bot");
      chatOptions.style.display = isLeadMode ? "none" : "flex";
      chatBody.appendChild(chatOptions);
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 600);
  }

  // Handle preset option clicks
  document.querySelectorAll(".chat-opt").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const question = e.target.textContent;
      const reply = e.target.getAttribute("data-reply");
      const action = e.target.getAttribute("data-action");

      chatOptions.style.display = "none";
      addMessage(question, "user");

      if (action === "meet") {
        isLeadMode = true;
        botReply("Great! Please provide your Email Address and briefly describe your project. Our team will reach out to you ASAP.");
      } else {
        botReply(reply);
      }
    });
  });

  // Handle custom typed messages
  async function handleSend() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = "";
    chatOptions.style.display = "none";
    addMessage(text, "user");

    // LEAD CAPTURE MODE - Sending to Email
    if (isLeadMode) {
      isLeadMode = false;
      botReply("Sending your details to our team...");
      chatSendBtn.disabled = true;

      try {
        const payload = {
          _subject: "New Meeting Request from Website Chatbot",
          "User Details": text,
          "Previous Question Asked": userContext || "None"
        };

        // Obfuscated URLs to prevent bot scraping
        const fsTarget = "https://formsubmit.co/ajax/" + atob("YWJoaXNoZWtAYWkudmFyc2FrYS5jb20=");
        const gsTarget = atob("aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J5dzdHWm5DTXdxZUdSVml5M2E5VEZKelJDREtwRUFXb0p5anF1R3lDNGM3ZFFPYUhGUDZ1T25tVmdQWE54aGltNDYvZXhlYw==");

        const response = await fetch(fsTarget, {
          method: "POST",
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });

        // Sync to Google Sheets instantly
        fetch(gsTarget, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(payload)
        }).catch(err => console.error(err));

        if (response.ok) {
          botReply("✅ Success! Your details have been sent. Our team will contact you shortly.");
        } else {
          botReply("❌ Sorry, there was an error sending your details. Please use the contact form on our page instead.");
        }
      } catch(e) {
        botReply("❌ Network error. Please try the contact form.");
      }
      chatSendBtn.disabled = false;
      return;
    }

    // NORMAL CHAT MODE - Basic Keyword Matching
    const lower = text.toLowerCase();
    userContext = text; // Save context in case they book a meeting next

    if (lower.includes("service") || lower.includes("testing") || lower.includes("offer")) {
      botReply("We offer Functional, Automation, Performance, Security, and AI-Powered Testing. Would you like to schedule a meeting to discuss further?");
    } else if (lower.includes("location") || lower.includes("where")) {
      botReply("We are headquartered in Hyderabad, India, but we serve clients globally!");
    } else if (lower.includes("contact") || lower.includes("phone") || lower.includes("meet") || lower.includes("hire")) {
      isLeadMode = true;
      botReply("I can forward your request directly to our team! Please reply with your Email Address and any details.");
    } else {
      isLeadMode = true;
      botReply("I'm still learning and might not understand everything perfectly! If you'd like a human to help you, please reply with your Email Address and I will forward this chat to our team.");
    }
  }

  // Bind Send events
  chatSendBtn.addEventListener("click", handleSend);
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSend();
  });
});
