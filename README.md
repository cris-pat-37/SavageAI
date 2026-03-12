# 🔥 SavageBot AI

SavageBot AI is a **brutally honest AI assistant** that roasts lazy questions and rewards effort.

Unlike typical chatbots that immediately give answers, SavageBot forces users to **think before asking**.

If you ask lazy questions, you get roasted.
If you show effort, you get taught.

---

## ✨ Features

* 🔥 **Savage Personality AI**
* 💬 Real-time AI chat interface
* 📜 **Conversation history**
* 🧠 **User memory system**
* 📋 **Copyable code blocks**
* ⭐ Built-in **feedback system**
* 🔑 **Bring your own API key**
* 🤖 Multiple AI model support

---

## 🧠 How SavageBot Works

SavageBot follows a **3-Ask Rule**:

| Attempt        | Behavior                   |
| -------------- | -------------------------- |
| 1️⃣ First ask  | Roasts you for being lazy  |
| 2️⃣ Second ask | Roasts harder + gives hint |
| 3️⃣ Third ask  | Finally gives the answer   |

If the user shows **effort (code / reasoning)** the bot immediately switches to **teaching mode**.

---

## 🤖 Supported Models

SavageBot supports multiple models through **Groq** and **OpenRouter**.

* Llama 3.3 70B
* Llama 3.1 8B (Fast)
* Mixtral 8x7B
* DeepSeek R1
* Llama 3.3 (OpenRouter)

---

## 🛠 Tech Stack

Frontend

* React
* Vite
* TailwindCSS

AI APIs

* Groq API
* OpenRouter API

Other

* LocalStorage (chat memory)
* Custom code block renderer
* Copy-to-clipboard functionality

---

## 📂 Project Structure

```
savagebot-ai/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── stores/
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── package.json
├── vite.config.js
└── README.md
```

---

## ⚙️ Installation

Clone the repository

```
git clone https://github.com/cris-pat-37/SavageAI.git
```

Go into the project

```
cd savagebot-ai
```

Install dependencies

```
npm install
```

Run the development server

```
npm run dev
```

---

## 🔑 API Keys

SavageBot works with **Groq** or **OpenRouter** keys.

Get a free Groq key:

https://console.groq.com/keys

Paste the key inside the app sidebar.

---

## 📋 Example Interaction

User:

> explain loops

SavageBot:

> Did you even try thinking before asking that?
> Go read the basics first.

User (asks again):

> explain loops

SavageBot:

> You're asking the same question again? Fine.
> A loop repeats actions. Try writing one yourself.

User (asks third time):

```
for i in range(1,11):
    print(i)
```

---

## 🚀 Future Improvements

* Streaming AI responses
* Token usage tracking
* Code execution sandbox
* Smarter user memory
* Analytics dashboard

---

## 👨‍💻 Author

Built by **Aravindh**

---

## ⭐ Support

If you like the project, consider giving it a **star on GitHub** ⭐

It helps others discover the project.
