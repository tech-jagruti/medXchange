💊 MedXchange – Medicine Distribution System

MedXchange is a full-stack web application that connects medicine distributors and medical stores through a centralized digital platform. It streamlines inventory management, ordering, and billing with real-time updates and secure transactions.
## 🚀 Features
- 🔄 Real-time medicine stock updates  
- 🛒 Multi-seller cart system  
- 🔐 Secure authentication (JWT + bcrypt)  
- 🧾 GST-based invoice generation  
- 📦 Order tracking system  
- 🔔 Notifications for order updates  
- 👥 Role-based access (Admin, Distributor, Buyer)  

## 🧩 Modules

### 👨‍💼 Admin
- Manage users (Distributors & Buyers)  
- Monitor platform activity  
- Approve or reject registrations  

### 🚚 Distributor
- Add and manage medicines  
- Update stock and pricing  
- Handle incoming orders  

### 🏥 Buyer (Medical Store)
- Search medicines  
- Compare prices  
- Place orders from multiple distributors  

## 🛠️ Tech Stack
- **Frontend:** React.js / Bootstrap / Tailwind  
- **Backend:** Node.js, Express.js  
- **Database:** MySQL (used in this project)  
- **Authentication:** JWT + bcrypt  
- **API:** RESTful APIs  

## 🎯 Objective
To digitize the traditional medicine supply chain by reducing manual errors, improving transparency, and enabling faster and more efficient transactions between distributors and buyers.

📸 Screenshots:
Home page

<img width="1898" height="909" alt="image" src="https://github.com/user-attachments/assets/f5a4e094-8377-47f2-85e6-142b9de3ec6d" />

Admin panel:
<img width="1896" height="911" alt="image" src="https://github.com/user-attachments/assets/4074ce48-1c5e-498f-bc69-09d66396e52d" />

Distributor panel:
<img width="1874" height="893" alt="image" src="https://github.com/user-attachments/assets/3ed7fbec-acbb-4803-85da-21c0fe39b815" />

Medical shop panel:
<img width="1872" height="909" alt="image" src="https://github.com/user-attachments/assets/7dda1d1c-fbd1-4fa3-9945-9005792a1012" />


⚙️ Installation & Setup
# Clone the repository
git clone https://github.com/tech-jagruti/medXchange.git

# Install dependencies
npm install

# Start backend
npm start

# Start frontend (if separate)
cd frontend
npm install
npm start

## Future Enhancements
   - 📊 AI-based demand prediction
   - 📱 Mobile app integration
   - 📈 Advanced analytics dashboard
