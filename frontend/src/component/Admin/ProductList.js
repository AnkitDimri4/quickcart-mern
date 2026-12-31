import React, { Fragment, useEffect, useState } from "react";
import axios from "../../axiosIn";
import { DataGrid } from "@mui/x-data-grid"; 
import "./admin.css";
import { rupees } from "../../utils/catalog";
import { useSelector, useDispatch } from "react-redux";
import { clearErrors, getAdminProduct, deleteProduct } from "../../actions/productAction";
import { Link, useNavigate } from "react-router-dom"; 
import { Button } from "@mui/material"; 
import MetaData from "../layout/MetaData";
import EditIcon from "@mui/icons-material/Edit"; 
import DeleteIcon from "@mui/icons-material/Delete";
import OfficeNav from "./OfficeNav";
import { DELETE_PRODUCT_RESET } from "../../constants/productConstants";
import { toast } from "react-toastify"; 
import "react-toastify/dist/ReactToastify.css";

const ProductList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { error, products } = useSelector((state) => state.products);
  const { error: deleteError, isDeleted } = useSelector((state) => state.product);

  const [adding, setAdding] = useState(false);
  const addSamples = async () => {
    setAdding(true);
    try {
      const { data } = await axios.post("/api/v1/admin/products/samples");
      toast.success(
        data.added || data.collections
          ? `Added ${data.added} sample products and ${data.collections} collections`
          : "The samples are already here"
      );
      dispatch(getAdminProduct());
    } catch (err) {
      toast.error(err.response?.data?.message || "That didn't reach the shop. Please try again.");
    }
    setAdding(false);
  };

  const deleteProductHandler = (id) => {
    const name = products?.find((p) => p._id === id)?.name;
    if (!window.confirm(`Delete ${name ? `"${name}"` : "this product"}? Its pictures and reviews go too, and this can't be undone.`)) return;
    dispatch(deleteProduct(id));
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
      toast.success("Product Deleted Successfully");
      navigate("/admin/dashboard");
      dispatch({ type: DELETE_PRODUCT_RESET });
    }

    dispatch(getAdminProduct());
  }, [dispatch, error, deleteError, isDeleted, navigate]);

  const columns = [
    { field: "id", headerName: "Product ID", minWidth: 150, flex: 0.5 , headerClassName: "superHeader"},
    { field: "name", headerName: "Name", minWidth: 150, flex: 1 , headerClassName: "superHeader" },
    { field: "stock", headerName: "Stock", type: "number", minWidth: 110, flex: 0.3 , headerClassName: "superHeader"},
    { field: "price", valueFormatter: ({ value }) => rupees(value), headerName: "Price", type: "number", minWidth: 110, flex: 0.5, headerClassName: "superHeader" },
    {
      field: "actions",
      headerName: "Actions",
      headerClassName: "superHeader",
      minWidth: 110,
      flex: 0.3,
      sortable: false,
      renderCell: (params) => (
        <Fragment>
          <Link to={`/admin/product/${params.id}`}>
            <EditIcon />
          </Link>
          <Button onClick={() => deleteProductHandler(params.id)}>
            <DeleteIcon />
          </Button>
        </Fragment>
      ),
    },
  ];

  const rows = products
    ? products.map((item) => ({
        id: item._id,
        stock: item?.Stock,
        price: item?.price,
        name: item?.name,
      }))
    : [];

  return (
    <Fragment>
      <MetaData title="Products - Admin" />
      <div className="dashboard">
        <OfficeNav />
        <div className="productListContainer">
          <div className="adminHead">
            <h1 id="productListHeading">Products</h1>
            <button type="button" className="btn quiet" disabled={adding} onClick={addSamples}>
              {adding ? "Adding..." : "Add sample products"}
            </button>
          </div>
          <DataGrid
            rows={rows}
            columns={columns}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10, 25]}
            disableRowSelectionOnClick
            autoHeight
            className="dataGrid"
          />
        </div>
      </div>
    </Fragment>
  );
};

export default ProductList;
