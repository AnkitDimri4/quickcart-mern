import React, { Fragment, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { rupees } from "../../utils/catalog";
import "../../styles/orders.css";
import { useSelector, useDispatch } from "react-redux";
import { clearErrors, myOrders } from "../../actions/orderAction";
import Loader from "../layout/Loader/Loader";
import { Link } from "react-router-dom";
import MetaData from "../layout/MetaData";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MyOrders = () => {
  const dispatch = useDispatch();

  const { loading, error, orders } = useSelector((state) => state.myOrders);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    dispatch(myOrders());
  }, [dispatch, error]);

  const columns = [
    { field: "id", headerName: "Order ID", minWidth: 300, flex: 1, headerClassName: "superHeader" },
    {
      field: "status",
      headerName: "Status",
      headerClassName: "superHeader",
      minWidth: 150,
      flex: 0.5,
      cellClassName: (params) =>
        params.value === "Delivered" ? "greenColor" : "redColor",
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      headerClassName: "superHeader",
      minWidth: 150,
      flex: 0.3,
    },
    {
      field: "amount",
      headerName: "Amount",
      headerClassName: "superHeader",
      type: "number",
      minWidth: 150,
      flex: 0.5,
      valueFormatter: ({ value }) => rupees(value),
    },
    {
      field: "actions",
      headerName: "Actions",
      headerClassName: "superHeader",
      minWidth: 150,
      flex: 0.3,
      sortable: false,
      renderCell: (params) => (
        <Link to={`/order/${params.row.id}`}>
          Open
        </Link>
      ),
    },
  ];

  const rows = orders?.map((item) => ({
    id: item._id,
    itemsQty: item.orderItems.length,
    status: item.orderStatus,
    amount: item.totalPrice,
  })) || [];

  return (
    <Fragment>
      <MetaData title={"Your orders | QuickCart"} />

      {loading ? (
        <Loader />
      ) : (
        <div className="wrap ordersPage">
          <h1 className="shopTitle">Your orders</h1>

          <DataGrid
            rows={rows}
            columns={columns}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10, 25]}
            autoHeight
            localeText={{ noRowsLabel: "No orders yet" }}
            disableRowSelectionOnClick
            className="myOrdersTable"
          />
        </div>
      )}
    </Fragment>
  );
};

export default MyOrders;
