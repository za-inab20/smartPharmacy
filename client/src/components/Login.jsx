
import { Container } from "reactstrap";
import { FaLock } from "react-icons/fa";

import Logo from "./Logo";
import LoginForm from "./LoginForm";

export default function Login() {

    return (
        <Container className="d-flex justify-content-center align-items-center">

            <div className="col-sm-12 col-md-7 col-lg-5 login-box p-4">

                <div className="row">

                    <div className="col d-flex justify-content-start">
                        <Logo />
                    </div>

                    <div className="col d-flex justify-content-end align-items-center">
                        <h2 className="text-end muted-text">
                            sign in <FaLock />
                        </h2>
                    </div>

                </div>

                <hr />

                <p className="muted-text">
                    Welcome back. Sign in to order and track your deliveries.
                </p>

                <LoginForm showDemo={false} />

            </div>

        </Container>
    );
}
