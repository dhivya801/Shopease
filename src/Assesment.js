
/*import {useEffect,useState} from 'react'
import axios from 'axios'
import {TextField,Button,Chip} from '@mui/material'
import {CheckCircle,LocalShipping,LocationOn,ShoppingBag,Person,Phone,CalendarMonth
} from '@mui/icons-material'
import './OrderTracking.css'
const OrderTracking=()=>{
    const[orders,setOrders]=useState([])
    const[search,setSearch]=useState("")
    const[searched,setSearched]=useState(false)

    useEffect(()=>{
        axios.get("http://localhost:5000")
        .then((res)=>{
            setOrders(res.data)
        })
    },[])
    const filteredValue=orders.filter(
        (item)=>item.orderId.toString()===search.trim()
    )
    return(
        <div className="page">
            <div className="search-section">
                <h2>Order Tracking</h2>
                <div className="search-box">
                    <TextField fullWidth 
                      size="small"
                        label="Enter Order ID"
                        value={search}
                        onChange={(e)=>{
                            setSearch(e.target.value)
                            setSearched(false)
                        }}
                    />
                    <Button variant="contained" onClick={()=>setSearched(true)}>
                        Track Order
                    </Button>
                    </div>
                </div>
                {searched && filteredValue.length===0 &&
                <div className="not-found">
                    <h3>Order Not Found</h3>
                    <p>Please enter a valid Order ID</p>
                </div>
            }
            {searched && filteredValue.map((i)=>{
                return(
                <div className="order-container" key={i.orderId}>
                    <div className="order-header">
                        <div>
                            <h2>Order Details — #{i.orderId}</h2>
                            <p>
                                    Placed on {i.orderDate}, {i.orderTime}
                                    &nbsp; · &nbsp; Item: {i.product}
                                </p>
                            </div>

                            <div className="header-right">
                                <Chip
                                    label={i.orderStatus}
                                    className={
                                        i.orderStatus==="Delivered"
                                        ?"status-delivered"
                                        :i.orderStatus==="Shipped"
                                        ?"status-shipped"
                                        :"status-processing"
                                    }
                                />
                                </div>

                        </div>

                        <div className="content-layout">
                            <div className="tracking-card">
                                <div className="card-heading">
                                    <h3>Shipment Tracking</h3>
                                </div>

                                <div className="timeline">
                                    <div className="timeline-row">
                                        <div className="timeline-icon completed">
                                            <CheckCircle/>
                                        </div>
                                        <div>
                                            <h4>Order Confirmed</h4>
                                            <p>{i.orderDate}, {i.orderTime}</p>
                                            <small>Order received and verified</small>
                                        </div>
                                    </div>
                                    <div className="timeline-row">
                                        <div className={i.shippedDate?"timeline-icon completed":"timeline-icon pending"}>
                                            <LocalShipping/>
                                        </div>
<div>
                                            <h4>Shipped from {i.shipmentLocation}</h4>

                                            <p>
                                                {i.shippedDate || "Not shipped yet"}
                                                {i.shippedTime && ", "+i.shippedTime}
                                            </p>

                                            <small>
                                                {i.shippedDate
                                                ?"Package dispatched from warehouse"
                                                :"Waiting for shipment"}
                                            </small>
                                        </div>

                                    </div>
                                    <div className="timeline-row">
                                        <div className={i.transitLocation?"timeline-icon completed":"timeline-icon pending"}>
                                            <LocationOn/>
                                        </div>

                                        <div>
                                            <h4>In Transit via {i.transitLocation || "Not available"}</h4>

                                            <p>
                                                {i.transitDate || "Transit update pending"}
                                                {i.transitTime && ", "+i.transitTime}
                                            </p>

                                            <small>
                                                {i.transitLocation
                                                ?"Package passed transit point"
                                                :"Waiting for transit update"}
                                            </small>
                                        </div>

                                    </div>

                                    <div className="timeline-row current-row">

                                        <div className={i.deliveredDate?"timeline-icon completed":"timeline-icon pending"}>
                                            <CheckCircle/>
                                        </div>

                                        <div className="timeline-details">

                                            <div className="current-heading">

                                                <h4>Delivered</h4>

                                                <span className="current-chip">
                                                    Current Status
                                                </span>

                                            </div>

                                            <p>
                                                {i.deliveredDate || "Not delivered yet"}
                                                {i.deliveredTime && ", "+i.deliveredTime}
                                            </p>

                                            <small>
                                                {i.deliveredDate
                                                ?"Order successfully delivered"
                                                :"Waiting for delivery"}
                                            </small>

                                        </div>

                                    </div>

                                </div>

                            </div>

                          

                            <div className="right-section">

                               

                                <div className="info-card">

                                    <h3>Product Details</h3>

                                    <div className="product-section">

                                        <div className="product-image">
                                            <ShoppingBag/>
                                            <span>Product</span>
                                        </div>

                                        <div>
                                            <h4>{i.product}</h4>
                                            <h3>₹{i.orderPrice}</h3>
                                            <p>Quantity: 1</p>
                                            <p>Payment Mode</p>
                                            <b>{i.orderPayment}</b>
                                        </div>

                                    </div>

                                </div>

                            

                                <div className="info-card">

                                    <h3>Delivery Information</h3>

                                    <div className="delivery-grid">

                                        <div className="delivery-item">
                                            <Person/>
                                            <div>
                                                <span>Name</span>
                                                <b>{i.orderName}</b>
                                            </div>
                                        </div>

                                        <div className="delivery-item">
                                            <Phone/>
                                            <div>
                                                <span>Contact</span>
                                                <b>{i.orderContact}</b>
                                            </div>
                                        </div>

                                        <div className="delivery-item">
                                            <LocationOn/>
                                            <div>
                                                <span>Destination</span>
                                                <b>{i.orderLocation}</b>
                                            </div>
                                        </div>

                                        <div className="delivery-item">
                                            <LocalShipping/>
                                            <div>
                                                <span>Delivery Status</span>

                                                <Chip
                                                    label={i.orderStatus}
                                                    size="small"
                                                    className={
                                                        i.orderStatus==="Delivered"
                                                        ?"status-delivered"
                                                        :i.orderStatus==="Shipped"
                                                        ?"status-shipped"
                                                        :"status-processing"
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="delivery-item full-width">
                                            <CalendarMonth/>
                                            <div>
                                                <span>Est. / Actual Delivery</span>

                                                <b>
                                                    {i.deliveredDate
                                                    ?i.deliveredDate+" "+i.deliveredTime
                                                    :"Not available"}
                                                </b>
                                            </div>
                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                      

                    </div>

                )

            })}

        </div>
    )
}

export default OrderTracking
*/