import { Container } from "reactstrap"


const developers = [
    { name: "Zainab Al Kitani", role: "Backend Developer", bio: "Zainab worked on the backend services and API development. She also managed the database, GitHub repository, and all test cases." },
    { name: "Naeema Al Rahbi", role: "Frontend Developer", bio: "Naeema is responsible for the frontend development and user interface design. She was also responsible for deploying the Docker containers and rendering the UI." },
    { name: "Fatma Al Araimi", role: "Frontend Developer", bio: "Fatma is responsible for the frontend development and ensured a good user experience and smooth system flow." },
    { name: "AI Tools Used", role: "AI Tools", bio: "Calude Anthropic was used to generate the initial code for the project, correct errors, find missing elements, and make sure the UX design matches the prototype." }
]

export default function AboutDevelopers() {
    return (
        <>
            <Container className="py-4">
                <div className="about-box">
                    <h1 className="mb-4">About the Developers</h1>
                    {
                        developers.map((developer) => {
                            return (
                                <div key={developer.name} className="about-dev">
                                    <h4 className="mb-1">{developer.name}</h4>
                                    <p className="box-topic mb-2">Role: {developer.role}</p>
                                    <p className="muted-text m-0">{developer.bio}</p>
                                </div>
                            )
                        })
                    }
                </div>
            </Container>
        </>
    )
}
