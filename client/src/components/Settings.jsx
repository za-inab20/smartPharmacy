import { useState } from "react"
import { Container, Row, Col, FormGroup, Label, Input, Button, Alert } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { updateUserThunk, changePasswordThunk, defaultLocationThunk, deleteUserThunk, logout } from "../features/userSlice.jsx"
import LocationPicker from "./LocationPicker"
import { profileValidationSchema, passwordValidationSchema } from "../validations/pharmEasyValidations.jsx"


export default function Settings() {
    const [profileMessage, setProfileMessage] = useState(null)
    const [passwordMessage, setPasswordMessage] = useState(null)
    const [pointMessage, setPointMessage] = useState(null)
    const [newPin, setNewPin] = useState(null)
    const [accountMessage, setAccountMessage] = useState(null)
    const [askDelete, setAskDelete] = useState(false)

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const isCustomer = currentUser.role == "customer"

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

    // pin = { lat, lng } to save, or null to remove the saved location
    const handleDefaultLocation = async (pin) => {
        const result = await dispatch(defaultLocationThunk({ email: currentUser.email, lat: pin ? pin.lat : null, lng: pin ? pin.lng : null }))
        setPointMessage(resultMessage(result, defaultLocationThunk))
        if (defaultLocationThunk.fulfilled.match(result)) setNewPin(null)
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
                <p className="muted-text">Manage your profile, password and delivery location.</p>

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

                {/* Saved delivery location (customers only) */}
                {
                    (isCustomer) &&
                    <div className="pe-box p-4">
                        <h5>Saved delivery location</h5>
                        <p className="small muted-text">Your pin is placed on the map at checkout. You can still move it for each order.</p>
                        <LocationPicker
                            pin={newPin || currentUser.defaultLocation}
                            onPick={setNewPin}
                            height={260}
                            label={newPin ? "New pin (not saved yet)" : "Saved location"}
                        />
                        <div className="d-flex flex-wrap gap-2 mt-3">
                            <Button className="ovel-btn btn-pe" type="button" disabled={!newPin} onClick={() => handleDefaultLocation(newPin)}>Save location</Button>
                            {
                                (currentUser.defaultLocation && !newPin) &&
                                <Button className="ovel-btn btn-pe-outline" type="button" onClick={() => handleDefaultLocation(null)}>Remove saved location</Button>
                            }
                            {
                                (newPin) &&
                                <Button className="ovel-btn btn-pe-outline" type="button" onClick={() => setNewPin(null)}>Cancel</Button>
                            }
                        </div>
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
