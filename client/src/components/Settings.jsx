import { useEffect, useState } from "react"
import { Container, Row, Col, FormGroup, Label, Input, Button, Alert } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { updateUserThunk, changePasswordThunk, defaultPointThunk, deleteUserThunk, logout } from "../features/userSlice.jsx"
import { getPointsThunk } from "../features/orderSlice.jsx"
import { profileValidationSchema, passwordValidationSchema } from "../validations/pharmEasyValidations.jsx"
import { omr } from "../data/pharmEasyData.jsx"


export default function Settings() {
    const [profileMessage, setProfileMessage] = useState(null)
    const [passwordMessage, setPasswordMessage] = useState(null)
    const [pointMessage, setPointMessage] = useState(null)
    const [accountMessage, setAccountMessage] = useState(null)
    const [askDelete, setAskDelete] = useState(false)

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const points = useSelector((state) => state.order.points)
    const isCustomer = currentUser.role == "customer"

    useEffect(() => {
        if (isCustomer) dispatch(getPointsThunk())
    }, [dispatch, isCustomer])

    // Each result is { ok, text } so the box can be green or red
    const resultMessage = (result, thunk) => {
        return thunk.fulfilled.match(result)
            ? { ok: true, text: result.payload.message }
            : { ok: false, text: result.payload }
    }

    const handleProfile = async (values) => {
        const result = await dispatch(updateUserThunk({ email: currentUser.email, userData: values }))
        setProfileMessage(resultMessage(result, updateUserThunk))
    }

    const handlePassword = async (values, { resetForm }) => {
        const result = await dispatch(changePasswordThunk({ email: currentUser.email, passwordData: values }))
        setPasswordMessage(resultMessage(result, changePasswordThunk))
        if (changePasswordThunk.fulfilled.match(result)) resetForm()
    }

    const handleDefaultPoint = async (e) => {
        const result = await dispatch(defaultPointThunk({ email: currentUser.email, defaultPoint: e.target.value }))
        setPointMessage(resultMessage(result, defaultPointThunk))
    }

    const handleLogout = () => {
        dispatch(logout())
        navigate("/")
    }

    const handleDelete = async () => {
        const result = await dispatch(deleteUserThunk(currentUser.email))
        if (deleteUserThunk.fulfilled.match(result)) {
            dispatch(logout())
            navigate("/")
        } else {
            setAskDelete(false)
            setAccountMessage({ ok: false, text: result.payload })
        }
    }

    const showMessage = (message) => {
        if (!message) return null
        return <Alert color={message.ok ? "success" : "danger"} className="mt-3 mb-0 py-2">{message.text}</Alert>
    }

    return (
        <>
            <Container className="py-2" style={{ maxWidth: "800px" }}>
                <h1>Settings</h1>
                <p className="muted-text">Manage your profile, password and delivery point.</p>

                {/* Profile */}
                <div className="pe-box p-4">
                    <h5>Profile</h5>
                    <Formik
                        initialValues={{ userName: currentUser.userName, phone: currentUser.phone || "" }}
                        validationSchema={profileValidationSchema}
                        onSubmit={handleProfile}
                    >
                        <Form>
                            <Row>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">Full name</Label>
                                        <Field type="text" name="userName" className="form-control" />
                                        <ErrorMessage name="userName" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">Mobile</Label>
                                        <Field type="tel" name="phone" className="form-control" />
                                        <ErrorMessage name="phone" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                            </Row>
                            <FormGroup>
                                <Label className="p-1">Email</Label>
                                <Input type="email" value={currentUser.email} readOnly disabled />
                                <small className="muted-text">Your email is your sign-in ID, so it can't be changed.</small>
                            </FormGroup>
                            <Button className="ovel-btn btn-pe" type="submit">Save profile</Button>
                            {showMessage(profileMessage)}
                        </Form>
                    </Formik>
                </div>

                {/* Password */}
                <div className="pe-box p-4">
                    <h5>Password</h5>
                    <Formik
                        initialValues={{ currentPassword: "", newPassword: "" }}
                        validationSchema={passwordValidationSchema}
                        onSubmit={handlePassword}
                    >
                        <Form>
                            <Row>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">Current password</Label>
                                        <Field type="password" name="currentPassword" className="form-control" />
                                        <ErrorMessage name="currentPassword" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">New password</Label>
                                        <Field type="password" name="newPassword" className="form-control" />
                                        <ErrorMessage name="newPassword" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                            </Row>
                            <Button className="ovel-btn btn-pe" type="submit">Update password</Button>
                            {showMessage(passwordMessage)}
                        </Form>
                    </Formik>
                </div>

                {/* Default delivery point (customers only) */}
                {
                    (isCustomer) &&
                    <div className="pe-box p-4">
                        <h5>Default delivery point</h5>
                        <p className="small muted-text">Pre-selected at checkout. You can still change it for each order.</p>
                        <FormGroup className="m-0">
                            <Label for="defaultPoint" className="p-1">Delivery point</Label>
                            <Input id="defaultPoint" type="select" value={currentUser.defaultPoint || ""} onChange={handleDefaultPoint}>
                                <option value="">No default</option>
                                {
                                    points.map((point) => {
                                        return (
                                            <option key={point._id} value={point.pointName}>
                                                {point.pointName} · {point.distanceKm} km · {omr(point.deliveryFee)}
                                            </option>
                                        )
                                    })
                                }
                            </Input>
                        </FormGroup>
                        {showMessage(pointMessage)}
                    </div>
                }

                {/* Account */}
                <div className="pe-box p-4">
                    <h5>Account</h5>
                    <div className="d-flex flex-wrap gap-2">
                        <button className="btn ovel-btn btn-pe-outline" onClick={handleLogout}>Sign out</button>
                        {
                            (isCustomer) &&
                            <button className="btn ovel-btn btn-outline-danger" onClick={() => setAskDelete(true)}>Delete account</button>
                        }
                    </div>
                    {
                        (askDelete) &&
                        <div className="d-flex flex-wrap align-items-center gap-2 mt-3 p-3 rounded-3" style={{ background: "#f9e0dd" }}>
                            <span className="me-auto fw-bold text-danger">This permanently deletes your account.</span>
                            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete my account</button>
                            <button className="btn btn-light btn-sm" onClick={() => setAskDelete(false)}>Back</button>
                        </div>
                    }
                    {showMessage(accountMessage)}
                </div>
            </Container>
        </>
    )
}
