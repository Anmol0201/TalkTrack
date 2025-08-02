# WhatsApp Chat Analyzer - Modern React Edition

A beautiful, modern web application for analyzing WhatsApp chat exports with stunning UI powered by React, TypeScript, Tailwind CSS, and Shadcn components.

## ✨ Features

### 📊 **Comprehensive Analytics**

- **Message Statistics**: Total messages, words, media, and links
- **Timeline Analysis**: Monthly and daily message patterns
- **Activity Mapping**: Busiest days and months
- **User Analytics**: Most active participants (for group chats)
- **Word Cloud**: Most common words with smart filtering
- **Emoji Analysis**: Popular emojis with visual breakdown

### 🎨 **Modern UI/UX**

- **Glassmorphism Design**: Beautiful frosted glass effects
- **Dark/Light Mode**: Toggle between themes with system preference support
- **Responsive Design**: Perfect on desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion powered interactions
- **Interactive Charts**: Built with Recharts for beautiful visualizations

### 🚀 **Technical Excellence**

- **TypeScript**: Full type safety and better developer experience
- **React 18**: Latest React features with modern hooks
- **Vite**: Lightning-fast development and building
- **Tailwind CSS**: Utility-first styling with custom design system
- **Shadcn UI**: High-quality, accessible component library

## 🛠️ **Tech Stack**

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Theme**: Custom dark/light mode system

## 📦 **Installation & Setup**

### Prerequisites

- Node.js 18+
- npm or yarn

### Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start development server**

   ```bash
   npm run dev
   ```

3. **Open in browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📱 **How to Use**

### 1. **Export WhatsApp Chat**

- Open WhatsApp on your phone
- Go to the chat you want to analyze
- Tap on chat name → More → Export Chat
- Choose "Without Media" for faster processing
- Send the .txt file to your computer

### 2. **Upload & Analyze**

- Open the web application
- Drag and drop your chat export file
- Or click to browse and select the file
- View instant analytics and insights!

### 3. **Explore Features**

- **Switch Users**: Toggle between "Overall" and individual users
- **View Charts**: Interactive timeline and activity charts
- **Theme Toggle**: Switch between dark and light modes
- **Word Analysis**: See most common words and emojis

## 📊 **Analytics Features**

### **Statistics Dashboard**

- Total message count
- Word count analysis
- Media sharing frequency
- Link sharing patterns

### **Timeline Analysis**

- Monthly message trends
- Daily activity patterns
- Peak communication periods

### **Activity Heatmaps**

- Busiest days of the week
- Most active months
- Hour-by-hour activity patterns

### **User Insights** (Group Chats)

- Most active participants
- Message distribution percentages
- Participation rankings

### **Content Analysis**

- Word frequency analysis
- Emoji usage patterns
- Media sharing statistics

## 🎨 **Design System**

### **Color Palette**

The app uses a sophisticated color system with CSS custom properties for seamless dark/light mode switching.

### **Typography**

- Primary: Inter font family
- Headings: Semibold weights for hierarchy
- Body: Regular weights for readability

### **Components**

- Glass morphism cards with backdrop blur
- Smooth hover transitions
- Consistent spacing and border radius
- Accessible focus states

## 🔧 **Development**

### **Project Structure**

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Card, etc.)
│   ├── file-upload.tsx # File upload component
│   ├── stats-cards.tsx # Statistics display
│   └── ...
├── lib/                # Utility functions
│   ├── utils.ts        # General utilities
│   └── whatsapp-processor.ts # Chat processing logic
├── styles.css          # Global styles and Tailwind imports
└── App.tsx            # Main application component
```

## 📄 **License**

This project is licensed under the MIT License.

---

**Built with ❤️ using React + TypeScript + Tailwind CSS**
