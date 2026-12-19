import { useState } from "react"
import { Alert, FormGroup, Label, Button, Spinner, Row, Col } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaUserPlus } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { employeeValidationSchema } from "../validations/pharmEasyValidations.jsx"
import { addEmployeeThunk } from "../features/userSlice.jsx"


// Admin dashboard: add a pharmacist, driver or another admin
export default function EmployeeForm() {
    const [isSaving, setIsSaving] = useState(false)
    const [result, setResult] = useState(null)

    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)

    const initialValues = {
        userName: "",
        email: "",
        phone: "",
        role: "pharmacist",
        password: ""
    }

    const handleAdd = async (values, { resetForm }) => {
        setIsSaving(true)
        const response = await dispatch(addEmployeeThunk({ ...values, actorEmail: currentUser.email }))
        setIsSaving(false)
        if (addEmployeeThunk.fulfilled.match(response)) {
            setResult({ color: "success", text: response.payload.message })
            resetForm()
        } else {
            setResult({ color: "danger", text: response.payload })
        }
    }

    return (
        <div className="col-lg-7">
            <p className="muted-text">New pharmacists, drivers and admins can only be added here. Anyone who signs up on the website gets a customer account.</p>

            {
                (result) &&
                <Alert color={result.color}>{result.text}</Alert>
            }

            <Formik
                initialValues={initialValues}
                validationSchema={employeeValidationSchema}
                onSubmit={handleAdd}
            >
                <Form>
                    <FormGroup className="p-1">
                        <Label className="p-1">Full name</Label>
                        <Field type="text" name="userName" className="form-control" />
                        <ErrorMessage name="userName" component="span" className="text-danger small" />
                    </FormGroup>

                    <Row>
                        <Col sm={6}>
                            <FormGroup className="p-1">
                                <Label className="p-1">Email</Label>
                                <Field type="email" name="email" className="form-control" />
                                <ErrorMessage name="email" component="span" className="text-danger small" />
                            </FormGroup>
                        </Col>
                        <Col sm={6}>
                            <FormGroup className="p-1">
                                <Label className="p-1">Mobile number</Label>
                                <Field type="tel" name="phone" className="form-control" />
                                <ErrorMessage name="phone" component="span" className="text-danger small" />
                            </FormGroup>
                        </Col>
                    </Row>

                    <Row>
                        <Col sm={6}>
                            <FormGroup className="p-1">
                                <Label className="p-1">Role</Label>
                                <Field as="select" name="role" className="form-select">
                                    <option value="pharmacist">Pharmacist</option>
                                    <option value="driver">Driver</option>
                                    <option value="admin">Admin</option>
                                </Field>
                                <ErrorMessage name="role" component="span" className="text-danger small" />
                            </FormGroup>
                        </Col>
                        <Col sm={6}>
                            <FormGroup className="p-1">
                                <Label className="p-1">Starting password</Label>
                                <Field type="password" name="password" className="form-control" />
                                <ErrorMessage name="password" component="span" className="text-danger small" />
                            </FormGroup>
                        </Col>
                    </Row>

                    <div className="p-1 mt-2">
                        <Button className="ovel-btn btn-pe" type="submit" disabled={isSaving}>
                            {
                                (isSaving) ?
                                    <Spinner size="sm" />
                                    :
                                    <>Add employee &nbsp; <FaUserPlus /></>
                            }
                        </Button>
                    </div>
                </Form>
            </Formik>
        </div>
    )
}
