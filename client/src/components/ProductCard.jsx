
import {
    categoryIcons,
    omr,
    stockLabel
} from "../data/pharmEasyData.jsx";

export default function ProductCard({ product, onChoose }) {

    const stock = stockLabel(product.stock);

    return (
        <div className="product-card">

            {/* Product image / category icon */}
            <div className="product-img">

                {categoryIcons[product.category]}

                {product.rxRequired && (
                    <span className="rx-tag">
                        Rx required
                    </span>
                )}

            </div>

            {/* Product information */}
            <div className="p-3 d-flex flex-column flex-grow-1">

                <span className="small-topic">
                    {product.category}
                </span>

                <h5 className="m-0">
                    {product.productName}
                </h5>

                <span className="muted-text small">
                    {product.packSize}
                </span>

                {/* Price and stock */}
                <div className="d-flex justify-content-between align-items-center my-2">

                    <span className="price">
                        {omr(product.price)}
                    </span>

                    <small className={"fw-bold " + stock.className}>
                        {stock.text}
                    </small>

                </div>

                {/* Customer product button */}
                {onChoose && (
                    <button
                        className="btn ovel-btn btn-pe w-100 mt-auto"
                        disabled={product.stock <= 0}
                        onClick={() => onChoose(product)}
                    >
                        {product.stock <= 0
                            ? "Out of stock"
                            : "Choose"}
                    </button>
                )}

            </div>

        </div>
    );
}
