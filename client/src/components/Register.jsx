
import { useEffect } from "react";
import {
    Alert,
    Container,
    FormGroup,
    Label,
    Button,
    Spinner,
    Row,
    Col
} from "reactstrap";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { FaUserPlus } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { registerValidationSchema } from "../validations/pharmEasyValidations.jsx";
import {
    registerThunk,
    resetStatus
} from "../features/userSlice.jsx";

import Logo from "./Logo";

export default function Register() {

    const { isLoading, isError, message } = useSelector(
        (state) => state.user
    );

    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const initialValues = {
        userName: "",
        email: "",
        phone: "",
        password: "",
        confPassword: "",
        role: "customer",
        terms: false
    };

    const handleRegister = async (values, { resetForm }) => {

        const userData = {
            userName: values.userName,
            email: values.email,
            phone: values.phone,
            password: values.password,
            role: values.role
        };

        console.log("REGISTER DATA:", userData);

        const registerResult = await dispatch(
            registerThunk(userData)
        );

        if (registerThunk.fulfilled.match(registerResult)) {

            const registeredEmail = values.email;

            resetForm();
            dispatch(resetStatus());

            navigate("/login", {
                replace: true,
                state: {
                    email: registeredEmail
                }
            });
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center">

            <div className="col-sm-12 col-md-8 col-lg-6 login-box p-4">

                {isError && message && (
                    <Alert color="danger">
                        {message}
                    </Alert>
                )}

                <div className="row">

                    <div className="col d-flex justify-content-start">
                        <Logo />
                    </div>

                    <div className="col d-flex justify-content-end align-items-center">
                        <h2 className="text-end muted-text">
                            sign up <FaUserPlus />
                        </h2>
                    </div>

                </div>

                <hr />

                <h3>Create your account</h3>

                <p className="muted-text">
                    Order medicines and get them delivered anywhere in Muscat.
                </p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={registerValidationSchema}
                    onSubmit={handleRegister}
                >

                    <Form>

                        <FormGroup className="p-1">
                            <Label className="p-1">Full name</Label>

                            <Field
                                type="text"
                                name="userName"
                                className="form-control"
                            />

                            <ErrorMessage
                                name="userName"
                                component="span"
                                className="text-danger small"
                            />
                        </FormGroup>

                        <FormGroup className="p-1">
                            <Label className="p-1">Email</Label>

                            <Field
                                type="email"
                                name="email"
                                className="form-control"
                            />

                            <ErrorMessage
                                name="email"
                                component="span"
                                className="text-danger small"
                            />
                        </FormGroup>

                        <FormGroup className="p-1">
                            <Label className="p-1">Mobile number</Label>

                            <Field
                                type="tel"
                                name="phone"
                                className="form-control"
                            />

                            <small className="muted-text d-block">
                                Used by the driver on delivery day.
                            </small>

                            <ErrorMessage
                                name="phone"
                                component="span"
                                className="text-danger small"
                            />
                        </FormGroup>

                        <FormGroup className="p-1">
                            <Label className="p-1">Account Type</Label>

                            <Field
                                as="select"
                                name="role"
                                className="form-select"
                            >
                                <option value="customer">
                                    Customer
                                </option>

                                <option value="pharmacist">
                                    Pharmacist
                                </option>

                                <option value="driver">
                                    Driver
                                </option>
                            </Field>
                        </FormGroup>

                        <Row>

                            <Col sm={6}>
                                <FormGroup className="p-1">
                                    <Label className="p-1">Password</Label>

                                    <Field
                                        type="password"
                                        name="password"
                                        className="form-control"
                                    />

                                    <ErrorMessage
                                        name="password"
                                        component="span"
                                        className="text-danger small"
                                    />
                                </FormGroup>
                            </Col>

                            <Col sm={6}>
                                <FormGroup className="p-1">
                                    <Label className="p-1">
                                        Confirm password
                                    </Label>

                                    <Field
                                        type="password"
                                        name="confPassword"
                                        className="form-control"
                                    />

                                    <ErrorMessage
                                        name="confPassword"
                                        component="span"
                                        className="text-danger small"
                                    />
                                </FormGroup>
                            </Col>

                        </Row>

                        <FormGroup
                            check
                            className="p-1"
                            style={{ marginLeft: "25px" }}
                        >

                            <Field
                                type="checkbox"
                                name="terms"
                                id="terms"
                                className="form-check-input"
                            />

                            <Label check for="terms">
                                I agree to the terms of use and privacy policy
                            </Label>

                            <ErrorMessage
                                name="terms"
                                component="div"
                                className="text-danger small"
                            />

                        </FormGroup>

                        <div className="p-1 mt-2">

                            <Button
                                className="ovel-btn btn-pe w-100"
                                type="submit"
                                disabled={isLoading}
                            >

                                {isLoading ? (
                                    <Spinner size="sm" className="me-2" />
                                ) : (
                                    <>
                                        Create account &nbsp;
                                        <FaUserPlus />
                                    </>
                                )}

                            </Button>

                        </div>

                        <p className="text-center muted-text mt-3 mb-0">
                            Already have an account?{" "}
                            <Link to="/login">Sign in</Link>
                        </p>

                    </Form>

                </Formik>

            </div>

        </Container>
    );
}
