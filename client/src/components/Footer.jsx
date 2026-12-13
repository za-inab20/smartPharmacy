import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <>
            <div className="footer d-flex justify-content-between align-items-center px-4">
                <span>© {new Date().getFullYear()} PharmEasy · Muscat, Oman · Prices in Omani rial (OMR)</span>
                <Link to="/about">About the Developers</Link>
            </div>
        </>
    )
}
