import { useState } from "react"
import { Modal, ModalBody, FormGroup, Label, Button, Row, Col, Alert } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaTags } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { addCategoryThunk, editCategoryThunk, getCategoriesThunk } from "../features/categorySlice.jsx"
import { getProductsThunk } from "../features/productSlice.jsx"
import { categoryValidationSchema } from "../validations/pharmEasyValidations.jsx"


// Admin: add a new category, or edit one when categoryToEdit is passed in
export default function CategoryForm({ isOpen, toggle, categoryToEdit, nextPosition }) {
    const [error, setError] = useState(null)

    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const editing = categoryToEdit != null

    const initialValues = {
        categoryName: categoryToEdit?.categoryName || "",
        description: categoryToEdit?.description || "",
        sortOrder: categoryToEdit?.sortOrder ?? nextPosition ?? 1,
        rxRequired: categoryToEdit?.rxRequired || false,
        isActive: categoryToEdit ? categoryToEdit.isActive : true
    }

    const handleSave = async (values, { resetForm }) => {
        const categoryData = { ...values, actorEmail: currentUser.email }
        const result = editing
            ? await dispatch(editCategoryThunk({ categoryId: categoryToEdit._id, categoryData }))
            : await dispatch(addCategoryThunk(categoryData))

        if (result.meta.requestStatus == "fulfilled") {
            await dispatch(getCategoriesThunk({ includeHidden: true }))
            // renaming a category also renames it on its products
            dispatch(getProductsThunk({ includeExpired: true }))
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
            <Modal isOpen={isOpen} toggle={handleClose} centered>
                <ModalBody className="p-4">
                    <div className="d-flex justify-content-between align-items-center">
                        <h3 className="m-0">{editing ? "Edit category" : "Add category"}</h3>
                        <h3 className="m-0 muted-text"><FaTags /></h3>
                    </div>
                    <hr />
                    <Formik
                        initialValues={initialValues}
                        enableReinitialize
                        validationSchema={categoryValidationSchema}
                        onSubmit={handleSave}
                    >
                        <Form>
                            <Row>
                                <Col md={8}>
                                    <FormGroup>
                                        <Label className="p-1">Category name</Label>
                                        <Field type="text" name="categoryName" className="form-control" />
                                        <ErrorMessage name="categoryName" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                                <Col md={4}>
                                    <FormGroup>
                                        <Label className="p-1">Position</Label>
                                        <Field type="number" name="sortOrder" min="1" step="1" className="form-control" />
                                        <ErrorMessage name="sortOrder" component="div" className="text-danger small" />
                                    </FormGroup>
                                </Col>
                            </Row>

                            <FormGroup>
                                <Label className="p-1">Short description</Label>
                                <Field type="text" name="description" className="form-control" placeholder="e.g. Plasters, bandages and antiseptics" />
                                <ErrorMessage name="description" component="div" className="text-danger small" />
                            </FormGroup>

                            <FormGroup switch className="p-1" style={{ marginLeft: "35px" }}>
                                <Field type="checkbox" name="rxRequired" id="categoryRx" className="form-check-input" role="switch" />
                                <Label check for="categoryRx">All products need a prescription</Label>
                            </FormGroup>
                            <FormGroup switch className="p-1" style={{ marginLeft: "35px" }}>
                                <Field type="checkbox" name="isActive" id="categoryActive" className="form-check-input" role="switch" />
                                <Label check for="categoryActive">Show in the shop</Label>
                            </FormGroup>

                            {
                                (error) &&
                                <Alert color="danger" className="mt-2">{error}</Alert>
                            }

                            <hr />
                            <div className="d-flex justify-content-end gap-2">
                                <Button className="ovel-btn btn-pe-outline" type="button" onClick={handleClose}>Cancel</Button>
                                <Button className="ovel-btn btn-pe" type="submit">{editing ? "Save changes" : "Add category"}</Button>
                            </div>
                        </Form>
                    </Formik>
                </ModalBody>
            </Modal>
        </>
    )
}
