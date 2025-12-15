# 🥗 Fat Loss Diet Planner

A full-stack web application that helps users generate and manage personalized fat-loss meal plans based on their body metrics, activity level, and dietary preferences.

---

## 🚀 Features

- 🔐 Secure authentication using HTTP-only cookies and JWT
- 📊 Personalized calorie calculations (BMI, BMR, TDEE)
- 🗓️ Weekly meal plan generation (breakfast, lunch, dinner)
- 🥘 Recipe-based planning with nutritional details
- ✏️ CRUD operations for user preferences and meal plans
- ⚡ Optimized performance using caching and server-side rendering

---

## 🛠️ Tech Stack

**Frontend**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS

**Backend**
- Next.js API Routes
- MongoDB + Mongoose
- Zod for validation
- JWT for authentication

---

## ⚙️ Performance & Optimization

- Server-Side Rendering (SSR) for authenticated data
- Request-level caching with ISR (`revalidate`)
- Batched database queries using `$in`
- Lean MongoDB queries to reduce memory overhead
- Normalized data access to avoid N+1 query problems

---

## 🔒 Security

- HTTP-only cookies for authentication
- Input validation and sanitization using Zod
- Protected API routes with token verification

---


---

## 🧠 How It Works

1. User enters personal details (age, weight, height, activity level)
2. App calculates daily calorie needs
3. A weekly meal plan is generated using stored recipes
4. Users can update or delete preferences anytime
5. Cached responses improve performance for repeated requests

---
## ⚠️ Limitations

- The accuracy of the generated meal plans depends on the availability and completeness of recipe data.
- Currently, the recipe dataset contains limited nutritional details and portion variations.
- Because of this limitation, the calculated daily calorie target and the actual calories of the generated meal plan may differ slightly.
- This deviation is expected and acceptable within the scope of the application, as the planner prioritizes feasibility and balanced meal distribution over exact calorie matching.
- Future improvements can reduce this gap by expanding the recipe database and incorporating more precise portion-based nutritional data.
---
## 📌 Future Enhancements

- Progress tracking & analytics
- Shopping list generation with exact quantity and cost estimation
- Redis-based caching
- Admin recipe management panel
- fetching of recipe data from the outsources, or third party services

---

## 👨‍💻 Author

Developed as a full-stack project to demonstrate secure architecture, performance optimization, and clean code practices using Next.js and MongoDB.


