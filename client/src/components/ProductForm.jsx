import { useEffect, useState } from "react"
import { Modal, ModalBody, FormGroup, Label, Button, Row, Col, Alert } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaBoxOpen } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { addProductThunk, editProductThunk, getProductsThunk } from "../features/productSlice.jsx"
import { productValidationSchema, dateValue } from "../validations/pharmEasyValidations.jsx"
import { getCategoriesThunk } from "../features/categorySlice.jsx"


// Add a new product, or edit one when productToEdit is passed in
export default function ProductForm({ isOpen, toggle, productToEdit }) {
    const [error, setError] = useState(null)

    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const categories = useSelector((state) => state.category.categories)
    const editing = productToEdit != null

    useEffect(() => {
        if (isOpen) dispatch(getCategoriesThunk({ includeHidden: true }))
    }, [dispatch, isOpen])

    const initialValues = {
        productName: productToEdit?.productName || "",
        packSize: productToEdit?.packSize || "",
        category: productToEdit?.category || "",
        price: productToEdit?.price ?? "",
        stock: productToEdit?.stock ?? "",
        expiryDate: productToEdit?.expiryDate ? productToEdit.expiryDate.slice(0, 10) : "",
        description: productToEdit?.description || "",
        howToUse: productToEdit?.howToUse || "",
        rxRequired: productToEdit?.rxRequired || false
    }

    const handleSave = async (values, { resetForm }) => {
        const productData = { ...values, actorEmail: currentUser.email }
        const result = editing
            ? await dispatch(editProductThunk({ productId: productToEdit._id, productData }))
            : await dispatch(addProductThunk(productData))

        if (result.meta.requestStatus == "fulfilled") {
            await dispatch(getProductsThunk({ includeExpired: true }))
            setError(null)
            resetForm()
            toggle()
        } else {
            setError(result.payload)
        }
    }

    const handleClose = () => {
        setError(null)
        toggle()
    }

    return (
        <>
            <Modal isOpen={isOpen} toggle={handleClose} centered size="lg">
                <ModalBody className="p-4">
                    <div className="d-flex justify-content-between align-items-center">
                        <h3 className="m-0">{editing ? "Edit product" : "Add product"}</h3>
                        <h3 className="m-0 muted-text"><FaBoxOpen /></h3>
                    </div>
                    <hr />
                    <Formik
                        initialValues={initialValues}
                        enableReinitialize
                        validationSchema={productValidationSchema}
                        onSubmit={handleSave}
                    >
                        <Form>
                            <FormGroup>
                                <Label className="p-1">Product name</Label>
                                <Field type="text" name="productName" className="form-control" />
                                <ErrorMessage name="productName" component="div" className="text-danger small" />
                            </FormGroup>

                            <Row>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">Pack size</Label>
                                        <Field type="text" name="packSize" className="form-control" />
                                        <ErrorMessage name="packSize" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={6}>
                                    <FormGroup>
                                        <Label className="p-1">Category</Label>
                                        <Field as="select" name="category" className="form-select">
                                            <option value="">Choose a category</option>
                                            {
                                                categories
                                                    .filter((category) => category.isActive || category.categoryName == productToEdit?.category)
                                                    .map((category) => (
                                                        <option key={category._id} value={category.categoryName}>
                                                            {category.categoryName}{category.isActive ? "" : " (hidden)"}{category.rxRequired ? " · Rx only" : ""}
                                                        </option>
                                                    ))
                                            }
                                        </Field>
                                        <ErrorMessage name="category" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={4}>
                                    <FormGroup>
                                        <Label className="p-1">Price (OMR)</Label>
                                        <Field type="number" name="price" step="0.050" min="0" className="form-control" />
                                        <ErrorMessage name="price" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={4}>
                                    <FormGroup>
                                        <Label className="p-1">Stock (units)</Label>
                                        <Field type="number" name="stock" step="1" min="0" className="form-control" />
                                        <ErrorMessage name="stock" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={4}>
                                    <FormGroup>
                                        <Label className="p-1">Expiry date</Label>
                                        <Field type="date" name="expiryDate" min={dateValue(1)} className="form-control" />
                                        <ErrorMessage name="expiryDate" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                            </Row>

                            <FormGroup>
                                <Label className="p-1">Description</Label>
                                <Field as="textarea" name="description" rows="3" className="form-control" />
                                <ErrorMessage name="description" component="div" className="text-danger small" />
                            </FormGroup>

                            <FormGroup>
                                <Label className="p-1">How to use</Label>
                                <Field type="text" name="howToUse" className="form-control" />
                                <ErrorMessage name="howToUse" component="div" className="text-danger small" />
                            </FormGroup>

                            <FormGroup switch className="p-1" style={{ marginLeft: "35px" }}>
                                <Field type="checkbox" name="rxRequired" id="rxRequired" className="form-check-input" role="switch" />
                                <Label check for="rxRequired">Requires a prescription</Label>
                            </FormGroup>

                            {
                                (error) &&
                                <Alert color="danger" className="mt-2">{error}</Alert>
                            }

                            <hr />
                            <div className="d-flex justify-content-end gap-2">
                                <Button className="ovel-btn btn-pe-outline" type="button" onClick={handleClose}>Cancel</Button>
                                <Button className="ovel-btn btn-pe" type="submit">{editing ? "Save changes" : "Add product"}</Button>
                            </div>
                        </Form>
                    </Formik>
                </ModalBody>
            </Modal>
        </>
    )
}
