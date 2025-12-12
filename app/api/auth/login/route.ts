import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"

// This is a placeholder for database connection
const mockUsers: any[] = []

// Default user that always can log in
const DEFAULT_USER = {
  id: "default-1",
  name: "Default User",
  email: "user@gmail.com",
  role: "tutor",
  // plain password is '1234' (we'll compare directly in the route)
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Backend validation
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    // Find user (in production, query your database)
    // Allow default built-in user (case-insensitive email)
    if (email.toLowerCase() === DEFAULT_USER.email.toLowerCase() && password === "1234") {
      const token = Buffer.from(JSON.stringify({ userId: DEFAULT_USER.id, email: DEFAULT_USER.email })).toString(
        "base64",
      )

      return NextResponse.json(
        {
          token,
          user: {
            id: DEFAULT_USER.id,
            name: DEFAULT_USER.name,
            email: DEFAULT_USER.email,
            role: DEFAULT_USER.role,
          },
        },
        { status: 200 },
      )
    }

    const user = mockUsers.find((u) => u.email === email)

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Generate token (in production, use proper JWT)
    const token = Buffer.from(JSON.stringify({ userId: user.id, email: user.email })).toString("base64")

    return NextResponse.json(
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
