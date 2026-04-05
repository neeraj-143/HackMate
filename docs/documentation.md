# Academic Documentation: HackMate AI

## 1. Abstract
HackMate AI is an intelligent platform designed to bridge the gap between students and hackathons. By utilizing Machine Learning (ML) for personalized event discovery and AI Agents for team building and roadmap generation, the platform provides a holistic ecosystem for competitive programming and innovation.

## 2. Problem Statement
Students often face three major hurdles:
1. **Discovery**: Missing out on relevant hackathons due to information overload.
2. **Team Building**: Difficulty in finding teammates with complementary skills.
3. **Preparation**: Lack of a structured plan to approach a specific hackathon theme.

## 3. Objectives
- To automate hackathon discovery based on user profiles.
- To facilitate smart team formation using skill-matching algorithms.
- To provide AI-driven preparation roadmaps for specific events.
- To offer a modern, responsive dashboard for tracking progress.

## 4. System Architecture
The system follows a **Serverless Full-Stack Architecture**:
- **Client Layer**: React.js SPA with Tailwind CSS.
- **Logic Layer**: Node.js services for ML (Similarity) and AI (Gemini).
- **Data Layer**: Firebase Firestore (NoSQL) and Firebase Auth.

## 5. ML Algorithm Explanation
**TF-IDF & Cosine Similarity (Simplified Implementation):**
- **Feature Extraction**: Skills and interests are converted into vectors.
- **Similarity Calculation**: The intersection of user skills and hackathon requirements is calculated.
- **Weighted Scoring**:
  - Skill Match: 50%
  - Domain Match: 30%
  - Description Similarity: 20%

## 6. AI Agent Design
The **Preparation Agent** acts as a consultant:
- **Input**: Hackathon metadata + User skill set.
- **Processing**: Large Language Model (Gemini) analyzes the theme and generates a JSON-structured roadmap.
- **Output**: 7-day task list, project ideas, and tech stack.

## 7. Viva Questions & Answers (Top 10)

1. **Q: What is the core problem HackMate AI solves?**
   *A: It solves the discovery, team-building, and preparation challenges students face in hackathons.*

2. **Q: How does the recommendation system work?**
   *A: It uses a weighted similarity algorithm that compares user skills and interests with hackathon requirements.*

3. **Q: Why did you use Firebase?**
   *A: Firebase provides real-time database capabilities, seamless authentication, and scales easily for student projects.*

4. **Q: How does the AI Agent generate roadmaps?**
   *A: It uses the Gemini API to process hackathon themes and user skills, generating a structured 7-day plan.*

5. **Q: What is the significance of "Complementary Skills" in teammate matching?**
   *A: A balanced team needs diverse roles (e.g., Frontend, Backend, ML). The system suggests users who have skills the current user lacks.*

6. **Q: How is the Match Score calculated?**
   *A: It's a percentage based on skill overlap, domain interest, and description similarity.*

7. **Q: What frontend libraries are used for UI/UX?**
   *A: Tailwind CSS for styling, Framer Motion for animations, and Recharts for data visualization.*

8. **Q: How do you handle authentication?**
   *A: Using Firebase Google Auth provider for secure, one-click login.*

9. **Q: Is the system responsive?**
   *A: Yes, it uses Tailwind's responsive utilities to work on mobile, tablet, and desktop.*

10. **Q: What is the future scope of this project?**
    *A: Integrating real-time chat, automated project submission, and mentor matching.*
