import logo from "../assets/logo.png"

export default function Logo() {
    return (
        <>
            <div className="d-flex align-items-center p-1">
                <img src={logo} className="logo-img" style={{ marginRight: "10px" }} />
                <h2 className="logo">Pharm<b>Easy</b></h2>
            </div>
        </>
    )
}
