require('dotenv').config()
const mongoose=require('mongoose')
const bcrypt=require('bcryptjs')
const Doctor=require('./models/Doctor')
const User=require('./models/User')
;(async()=>{try{await mongoose.connect(process.env.MONGO_URI);const doctors=[
{name:'Dr. Rahul Sharma',specialization:'Cardiologist',consultationFee:800,isAvailable:true},
{name:'Dr. Priya Patel',specialization:'Dermatologist',consultationFee:600,isAvailable:true},
{name:'Dr. Amit Shah',specialization:'Neurologist',consultationFee:1000,isAvailable:false}
];for(const d of doctors)await Doctor.updateOne({name:d.name},{$set:d},{upsert:true});const password=await bcrypt.hash('Doctor@123',12);await User.updateOne({email:'doctor@medislot.com'},{$set:{name:'MediSlot Doctor',email:'doctor@medislot.com',password,phone:'9999999999',role:'doctor'}},{upsert:true});console.log('Seeded 3 doctors and doctor login: doctor@medislot.com / Doctor@123')}catch(e){console.error(e)}finally{await mongoose.disconnect()}})()
