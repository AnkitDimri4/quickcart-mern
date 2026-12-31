import React, { Fragment, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid"; // MUI v5 DataGrid
import "./admin.css";
import { useSelector, useDispatch } from "react-redux";
import { clearErrors, getAllReviews, deleteReviews } from "../../actions/productAction";
import { Button } from "@mui/material"; 
import MetaData from "../layout/MetaData";
import DeleteIcon from "@mui/icons-material/Delete"; 
import StarIcon from "@mui/icons-material/Star";
import OfficeNav from "./OfficeNav";
import { DELETE_REVIEW_RESET } from "../../constants/productConstants";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom"; 

const ProductReviews = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { error: deleteError, isDeleted } = useSelector((state) => state.review);
  const { error, reviews, loading } = useSelector((state) => state.productReviews);

  const [productId, setProductId] = useState("");

  const deleteReviewHandler = (reviewId) => {
    const name = reviews?.find((r) => r._id === reviewId)?.name;
    if (!window.confirm(`Delete the review${name ? ` by ${name}` : ""}? This can't be undone.`)) return;
    dispatch(deleteReviews(reviewId, productId));
  };

  const productReviewsSubmitHandler = (e) => {
    e.preventDefault();
    if (productId.length === 24) {
      dispatch(getAllReviews(productId));
    } else {
      toast.error("Invalid Product ID");
    }
  };

  useEffect(() => {
    if (productId.length === 24) {
      dispatch(getAllReviews(productId));
    }

    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }

    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearErrors());
    }

    if (isDeleted) {
      toast.success("Review Deleted Successfully");
      navigate("/admin/reviews"); // updated from history.push
      dispatch({ type: DELETE_REVIEW_RESET });
    }
  }, [dispatch, error, deleteError, isDeleted, navigate, productId]);

  const columns = [
    { field: "id", headerName: "Review ID", minWidth: 150, flex: 0.5 },
    { field: "user", headerName: "User", minWidth: 150, flex: 0.6 },
    { field: "comment", headerName: "Comment", minWidth: 150, flex: 1 },
    {
      field: "rating",
      headerName: "Rating",
      type: "number",
      minWidth: 110,
      flex: 0.4,
      cellClassName: (params) => (params.value >= 3 ? "greenColor" : "redColor"),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 110,
      flex: 0.3,
      sortable: false,
      renderCell: (params) => (
        <Fragment>
          <Button onClick={() => deleteReviewHandler(params.id)}>
            <DeleteIcon />
          </Button>
        </Fragment>
      ),
    },
  ];

  const rows = reviews?.map((item) => ({
    id: item._id,
    rating: item.rating,
    comment: item.comment,
    user: item.name,
  })) || [];

  return (
    <Fragment>
      <MetaData title="Reviews - Admin" />

      <div className="dashboard">
        <OfficeNav />
        <div className="productReviewsContainer">
          <form className="productReviewsForm" onSubmit={productReviewsSubmitHandler}>
            <h1 className="productReviewsFormHeading">Reviews</h1>

            <div>
              <StarIcon />
              <input
                type="text"
                placeholder="Product Id"
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              />
            </div>

            <Button
              id="createProductBtn"
              type="submit"
              disabled={loading || productId === ""}
            >
              Search
            </Button>
          </form>

          {reviews && reviews.length > 0 ? (
            <DataGrid
              rows={rows}
              columns={columns}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10, 25]}
              disableRowSelectionOnClick
              autoHeight
            />
          ) : (
            <p>Paste a product's ID to see its reviews.</p>
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default ProductReviews;
