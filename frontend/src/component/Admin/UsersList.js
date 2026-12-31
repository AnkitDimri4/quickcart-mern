import React, { Fragment, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid"; 
import "./admin.css";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom"; 
import { Button } from "@mui/material"; 
import MetaData from "../layout/MetaData";
import EditIcon from "@mui/icons-material/Edit"; 
import DeleteIcon from "@mui/icons-material/Delete";
import OfficeNav from "./OfficeNav";
import { getAllUsers, clearErrors, deleteUser } from "../../actions/userAction";
import { DELETE_USER_RESET } from "../../constants/userConstants";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const UsersList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate(); 

  const { error, users } = useSelector((state) => state.allUsers);
  const { error: deleteError, isDeleted, message } = useSelector(
    (state) => state.profile
  );

  const deleteUserHandler = (id) => {
    const name = users?.find((u) => u._id === id)?.name;
    if (!window.confirm(`Delete the account${name ? ` of ${name}` : ""}? This can't be undone.`)) return;
    dispatch(deleteUser(id));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }

    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearErrors());
    }

    if (isDeleted) {
      toast.success(message);
      navigate("/admin/users"); // v6
      dispatch({ type: DELETE_USER_RESET });
    }

    dispatch(getAllUsers());
  }, [dispatch, error, deleteError, isDeleted, message, navigate]);

  const columns = [
    { field: "id", headerName: "User ID", minWidth: 110,  flex: 0.8, headerClassName: "superHeader"},
    { field: "email", headerName: "Email", minWidth: 150, flex: 1, headerClassName: "superHeader"},
    { field: "name", headerName: "Name", minWidth: 110, flex: 0.5, headerClassName: "superHeader" },
    {
      field: "role",
      headerName: "Role",
      headerClassName: "superHeader",
      minWidth: 110,
      flex: 0.3,
      cellClassName: (params) =>
        params.value === "admin" ? "greenColor" : "redColor",
    },
    {
      field: "actions",
      headerName: "Actions",
      headerClassName: "superHeader",
      minWidth: 110,
      flex: 0.3,
      sortable: false,
      renderCell: (params) => (
        <Fragment>
          <Link to={`/admin/user/${params.id}`}>
            <EditIcon />
          </Link>
          <Button onClick={() => deleteUserHandler(params.id)}>
            <DeleteIcon />
          </Button>
        </Fragment>
      ),
    },
  ];

  const rows = users
    ? users.map((user) => ({
        id: user._id,
        role: user.role,
        email: user.email,
        name: user.name,
      }))
    : [];

  return (
    <Fragment>
      <MetaData title="People - Admin" />

      <div className="dashboard">
        <OfficeNav />
        <div className="productListContainer">
          <h1 id="productListHeading">People</h1>

          <DataGrid
            rows={rows}
            columns={columns}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10, 25]}
            disableRowSelectionOnClick
            autoHeight
          />
        </div>
      </div>
    </Fragment>
  );
};

export default UsersList;
