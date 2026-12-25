import React, { useState } from "react";
import { ListItemIcon, Menu, MenuItem } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { logout } from "../../../actions/userAction";

const UserOptions = ({ user }) => {
  const [anchor, setAnchor] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const go = (path) => () => {
    setAnchor(null);
    navigate(path);
  };

  const logoutUser = () => {
    setAnchor(null);
    dispatch(logout());
    toast.success("You're signed out");
    navigate("/");
  };

  const options = [
    ...(user?.role === "admin" ? [["Dashboard", <DashboardIcon />, go("/admin/dashboard")]] : []),
    ["Your orders", <ListAltIcon />, go("/orders")],
    ["Saved", <FavoriteBorderIcon />, go("/saved")],
    ["Your profile", <PersonIcon />, go("/account")],
    ["Sign out", <ExitToAppIcon />, logoutUser],
  ];

  return (
    <>
      <button
        type="button"
        className="avatarBtn"
        aria-label="Your account"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <img src={user?.avatar?.url || "/Profile.png"} alt="" />
      </button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 1.5, minWidth: 210, border: "1px solid", borderColor: "divider" } } }}
      >
        {options.map(([name, icon, onClick]) => (
          <MenuItem key={name} onClick={onClick} sx={{ py: 1.2 }}>
            <ListItemIcon>{icon}</ListItemIcon>
            {name}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default UserOptions;
