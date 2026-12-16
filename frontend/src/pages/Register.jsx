import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Register(){
    const [formData, setFormData]=useState({
        name:"",
        email:"",
        password:"", 
    });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();


  const handleChange=(e)=>{
    setFormData({
        ...formData,
        [e.target.name]:e.target.value,

    });
  };

  const handleSubmit=async(e)=>{
    e.preventDefault();

    setMessage("");
    setError("");

    try{
        const response=await API.post("/auth/register",formData);
        setMessage(response.data.message || "Registration successful");
        setFormData({name:"",email:"",password:""});
        navigate("/login");
    } catch(err){
        setError(
            err.response?.data?.message || "Registration failed"
        )
   
    
  }
}

return (
    <div className="auth-container">
    <h2>Create Account</h2>
     <form onSubmit={handleSubmit}>
     <input name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required />
    
    <input  name="email"  
     type="email"  placeholder="Email" 
     value={formData.email}
     onChange={handleChange}
     required
     />

     <input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
      <button type="submit">Register</button>
     </form>
     {message && <p className="success-message">{message}</p>}
     {error && <p className="error-message">{error}</p>}

     <p className="auth-switch">
       Already have an account? <Link to="/login">Log in</Link>
     </p>
    </div>
);

}

export default Register;