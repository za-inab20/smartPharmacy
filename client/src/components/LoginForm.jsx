
import { useEffect } from "react";
import {
    Alert,
    FormGroup,
    Label,
    Button,
    Spinner
} from "reactstrap";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { FaSignInAlt } from "react-icons/fa";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { loginValidationSchema } from "../validations/pharmEasyValidations.jsx";
import { loginThunk, resetStatus } from "../features/userSlice.jsx";

// Redirect users according to their roles
const roleHome = {
    customer: "/home",
    pharmacist: "/pharmacist",
    driver: "/driver",
    admin: "/admin"
};

export default function LoginForm() {

    const { isLoading, isError, message } = useSelector(
        (state) => state.user
    );

    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const initialValues = {
        email: "",
        password: ""
    };

    const handleLogin = async (values, { resetForm }) => {

        const result = await dispatch(
            loginThunk({
                email: values.email,
                password: values.password
            })
        );

        if (loginThunk.fulfilled.match(result)) {

            const user = result.payload.currentUser;

            resetForm();

            // Navigate to the correct page based on user role
            const destination = roleHome[user.role];

            if (destination) {
                navigate(destination, { replace: true });
            } else {
                dispatch(resetStatus());
            }
        }
    };

    return (
        <>
            {isError && message && (
                <Alert color="danger">
                    {message}
                </Alert>
            )}

            <Formik
                initialValues={initialValues}
                validationSchema={loginValidationSchema}
                onSubmit={handleLogin}
            >

                <Form>

                    {/* Email */}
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

                    {/* Password */}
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

                    {/* Forgot password */}
                    <div className="p-1 d-flex justify-content-end">
                        <a
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();

                                alert(
                                    "Please contact the pharmacy to reset your password."
                                );
                            }}
                        >
                            Forgot password?
                        </a>
                    </div>

                    {/* Submit */}
                    <div className="p-1 mt-2">

                        <Button
                            className="ovel-btn btn-pe w-100"
                            type="submit"
                            disabled={isLoading}
                        >

                            {isLoading ? (
                                <Spinner
                                    size="sm"
                                    className="me-2"
                                />
                            ) : (
                                <>
                                    Sign in &nbsp;
                                    <FaSignInAlt />
                                </>
                            )}

                        </Button>

                    </div>

                    {/* Register link */}
                    <p className="text-center muted-text mt-3 mb-0">
                        New to PharmEasy?{" "}
                        <Link to="/register">
                            Create an account
                        </Link>
                    </p>

                </Form>

            </Formik>
        </>
    );
}
