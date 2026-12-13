import { useEffect } from "react"
import { Alert, FormGroup, Label, Button, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaSignInAlt } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import { loginValidationSchema } from "../validations/pharmEasyValidations.jsx"
import { loginThunk, resetStatus } from "../features/userSlice.jsx"
import { roleHome, demoAccounts, demoPassword } from "../data/pharmEasyData.jsx"


// Used on the landing page and on the Sign in page
export default function LoginForm({ showDemo }) {
    const { isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(resetStatus())
    }, [dispatch])

    const initialValues = {
        email: "",
        password: "",
        remember: true
    }

    const handleLogin = async (values, { resetForm }) => {
        const result = await dispatch(loginThunk(values))
        if (loginThunk.fulfilled.match(result)) {
            resetForm()
            navigate(roleHome[result.payload.currentUser.role], { replace: true })
        }
    }

    return (
        <>
            {
                (isError && message) &&
                <Alert color="danger">{message}</Alert>
            }
            <Formik
                initialValues={initialValues}
                validationSchema={loginValidationSchema}
                onSubmit={handleLogin}
            >
                {({ setValues, submitForm }) => (
                    <Form>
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

                        <div className="p-1 d-flex justify-content-between align-items-center">
                            <FormGroup check className="m-0">
                                <Field type="checkbox" name="remember" id="remember" className="form-check-input" />
                                <Label check for="remember">Remember me</Label>
                            </FormGroup>
                            <a href="#" onClick={(e) => { e.preventDefault(); alert("Please contact the pharmacy to reset your password.") }}>
                                Forgot password?
                            </a>
                        </div>

                        <div className="p-1 mt-2">
                            <Button className="ovel-btn btn-pe w-100" type="submit" disabled={isLoading}>
                                {
                                    isLoading ?
                                        <>
                                            <Spinner size="sm" className="me-2">&nbsp;</Spinner>
                                        </>
                                        :
                                        <>
                                            Sign in &nbsp; <FaSignInAlt />
                                        </>
                                }
                            </Button>
                        </div>

                        {
                            (showDemo) &&
                            <div className="cream-box p-3 mt-3">
                                <p className="small fw-bold muted-text mb-2">Demo accounts (password: {demoPassword})</p>
                                <div className="d-flex flex-wrap gap-2">
                                    {
                                        demoAccounts.map((account) => {
                                            return (
                                                <Button
                                                    key={account.email}
                                                    type="button"
                                                    size="sm"
                                                    className="ovel-btn btn-pe-outline"
                                                    onClick={async () => {
                                                        await setValues({ email: account.email, password: demoPassword, remember: true })
                                                        submitForm()
                                                    }}
                                                >
                                                    {account.label}
                                                </Button>
                                            )
                                        })
                                    }
                                </div>
                            </div>
                        }

                        <p className="text-center muted-text mt-3 mb-0">
                            New to PharmEasy? <Link to="/register">Create an account</Link>
                        </p>
                    </Form>
                )}
            </Formik>
        </>
    )
}
