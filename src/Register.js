/*import {useState} from 'react'
import axios from "axios"
import "./App.css"
function Register() {
    const[name,setName]=useState("")
    const[email,setEmail]=useState("")
    const[password,setPassword]=useState("")
    const[confirmPassword,setConfirmPassword]=useState("")

    const register=()=>{
        if(name=="" || email=="" || password=="" || confirmPassword==""){
            alert("Please fill all details")
        }else if (password!=confirmPassword){
            alert("Password does not match")
        }else{
            axios.post("http://localhost:5000/register",{
                name:name,
                email:email,
                password:password
            })
            .then((res)=>{
                alert(res.data.message);
                setName("")
                setEmail("")
                setPassword("")
                setConfirmPassword("")
            })
            .catch((err)=>{
                alert(err.response?.data?.message || "Registeration Failed")
            })
        }
    }
  return (
   <div className='container'>
    <div className='register-box'>
        <h1>Create Account</h1>
        <p>Register to get started</p>
        <label>Name</label>
        <input
        type="text"
        placeholder='Enter your name'
        value={name}
         onChange={(e) => setName(e.target.value)}
        />
        <label>Email</label>
        <input
        type="email"
        placeholder='Enter your email'
        value={email}
         onChange={(e) => setEmail(e.target.value)}
        />
        <label>Password</label>
        <input
        type="password"
        placeholder='Enter your password'
        value={password}
         onChange={(e) => setPassword(e.target.value)}
        />
        <label>Confirm Password</label>
        <input
        type="password"
        placeholder='Confirm your password'
        value={confirmPassword}
         onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button onClick={register}>Register</button>
        <p className='login-text'>Already have an account? <span>Login</span></p>
    </div>
   </div>
  )
}

export default Register*/
import React, { useState,useEffect } from 'react';
import axios from 'axios';
 import { Box, Typography, TextField, Button, Paper, Container } from '@mui/material';

 const Register = () => {
  
  const [name, setName] = useState({
    stud_id:'',
    name: '',
    pass: '',
     email: '',
     phone: '',
     department: '',
     year: '',
     rollno: '',
     status:''
   });

   const [item, setItem] = useState({
    nameDup:'',
    emailDup:'',
    passDup:''
   });


   const[userData,setUserData]=useState([])
     useEffect(()=>{
      axios.get('http://localhost:5000/add')
      .then(res=>{setUserData(res.data)})
      .catch((err)=>{
      console.log(err.message)
     })
    sessionStorage.setItem("name","praveen")
    },[])
     
console.log(userData[0])

   const checkLogin=()=>{
    if(userData.length>0){
        if(userData[0].pass==1234){
            console.log("success")
        }
        else{
            console.log("error pass")
        }
    }
    else{
        console.log("No user data found")
    }
}

   const handleChange = (e) => {
     setName({ ...name, [e.target.name]: e.target.value });
   };

const handleChangeDup = (e) => {
     setItem({ ...item, [e.target.name]: e.target.value });
   };


   const addItem = async () => {
    try {
      const combinedData = {...name,... item};
      console.log("Sending:", combinedData);
      const res = await axios.post('http://localhost:5000/add', combinedData);
      console.log(res.data);
      alert("Registered successfully!");
    } catch (error) {
      console.error("Error submitting form:", error);
    }
   };


   return (
     <Container maxWidth="sm">
       <Paper elevation={5} sx={{ mt: 5, p: 4, borderRadius: 3 }}>
         <Box textAlign="center" mb={3}>
           <Typography variant="h5" fontWeight="bold" color="primary">
             MUTHAYAMMAL ENGINEERING COLLEGE
           </Typography>
           <Typography variant="h6" color="text.secondary">
             Student Registration Portal
           </Typography>
         </Box>

         <Box>
          
          <TextField label="Id" name="stud_id" type="number" value={name.stud_id} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Name" name="name"     value={name.name} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Password" name="pass" type="password" value={name.pass} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Email" name="email"   type="email" value={name.email} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Phone" name="phone"    value={name.phone} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Department" name="department" value={name.department} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Year" name="year"      value={name.year} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="Roll Number" name="rollno" value={name.rollno} onChange={handleChange} margin="normal" fullWidth />
           <TextField label="status" name="status" type="text"    value={name.status} onChange={handleChange} margin="normal" fullWidth />

      <TextField label="Name" name="nameDup" value={item.nameDup} onChange={handleChangeDup} margin="normal" fullWidth />
        <TextField label="Password" name="passDup" type="password" value={item.passDup} onChange={handleChangeDup} margin="normal" fullWidth />
      <TextField label="Email" name="emailDup" type="email" value={item.emailDup} onChange={handleChangeDup} margin="normal" fullWidth />
           <Button
             variant="contained"
             color="primary"
             size="large"
             onClick={addItem}
             fullWidth
             sx={{ mt: 3 }}
           >
             Register
           </Button>
         </Box>
       </Paper>
     </Container>
   );
 };

 export default Register;