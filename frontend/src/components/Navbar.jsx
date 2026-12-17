import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";


function NavBar(){
    const navigate = useNavigate();

    const handleLogout=()=>{
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login")
    };

    return (
        <nav className="navbar">
         <Link to= "/dashboard" className="logo">
         Sweety
         </Link>

         <div className="nav-links">
            <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/readings">Readings</NavLink>
        <NavLink to="/reports">Reports</NavLink>

        <button onClick={handleLogout} className="logout-btn">
            Logout
        </button>
         </div>
        </nav>
    )
}

export default NavBar;