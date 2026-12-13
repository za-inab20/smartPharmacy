import { Container } from "reactstrap"

const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."

const developers = [
    { name: "Naeema Al Rahbi", role: "Lorem ipsum dolor", bio: lorem },
    { name: "Zainab Al Kitani", role: "Lorem ipsum dolor", bio: lorem },
    { name: "Fatma Al Araimi", role: "Lorem ipsum dolor", bio: lorem }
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
