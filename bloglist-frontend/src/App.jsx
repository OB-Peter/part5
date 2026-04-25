import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  useNavigate,
  useMatch,
  Navigate
} from 'react-router-dom'
import { Link as RouterLink } from 'react-router-dom'
import {
  AppBar,
  Toolbar,
  Button,
  TextField,
  Typography,
  Box,
  Paper,
  Container,
  Alert
} from '@mui/material'

import blogService from './services/blogs'
import loginService from './services/login'
import BlogForm from './components/BlogForm'
import BlogView from './components/Blog'

// ── Sub-components (outside App) ─────────────────────────

const BlogList = ({ blogs }) => (
  <div>
    {[...blogs]
      .sort((a, b) => b.likes - a.likes)
      .map(blog => (
        <div key={blog.id}>
          <RouterLink to={`/blogs/${blog.id}`}>{blog.title}</RouterLink> — {blog.author}
        </div>
      ))}
  </div>
)

const LoginView = ({
  username,
  password,
  setUsername,
  setPassword,
  handleLogin
}) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      mt: 6
    }}
  >
    <Paper
      elevation={3}
      sx={{
        p: 4,
        width: '100%',
        maxWidth: 400
      }}
    >
      <Typography variant="h5" component="h2" gutterBottom>
        Log in to application
      </Typography>

      <Box
        component="form"
        onSubmit={handleLogin}
        autoComplete="off"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <TextField
          label="username"
          id="username"
          type="text"
          value={username}
          onChange={({ target }) => setUsername(target.value)}
          fullWidth
        />

        <TextField
          label="password"
          id="password"
          type="password"
          value={password}
          onChange={({ target }) => setPassword(target.value)}
          fullWidth
        />

        <Button
          type="submit"
          variant="contained"
          color="primary"
          fullWidth
        >
          login
        </Button>
      </Box>
    </Paper>
  </Box>
)

const Navigation = ({ user, handleLogout }) => (
  <AppBar position="static" sx={{ mb: 3 }}>
    <Toolbar>
      <Button
        color="inherit"
        component={RouterLink}
        to="/"
      >
        blogs
      </Button>

      {!user && (
        <Button
          color="inherit"
          component={RouterLink}
          to="/login"
        >
          login
        </Button>
      )}

      {user && (
        <Button
          color="inherit"
          component={RouterLink}
          to="/create"
        >
          create
        </Button>
      )}

      <Box sx={{ flexGrow: 1 }} />

      {user && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body1">
            {user.name} logged in
          </Typography>

          <Button
            color="inherit"
            variant="outlined"
            onClick={handleLogout}
            sx={{
              borderColor: 'white',
              color: 'white',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)'
              }
            }}
          >
            logout
          </Button>
        </Box>
      )}
    </Toolbar>
  </AppBar>
)

const Notification = ({ notification }) => {
  if (!notification) return null

  return (
    <Box sx={{ mb: 3 }}>
      <Alert
        severity={notification.type === 'error' ? 'error' : 'success'}
        className={notification.type}
        variant="filled"
      >
        {notification.message}
      </Alert>
    </Box>
  )
}

// ── App ──────────────────────────────────────────────────

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogs = await blogService.getAll()
        setBlogs(blogs)
      } catch (error) {
        showNotification('Failed to fetch blogs', 'error')
      }
    }
    fetchBlogs()
  }, [])

  const blogToShow = match
    ? blogs.find(b => b.id === match.params.id)
    : null

  if (loading) return null

  // ── Handlers ────────────────────────────────────

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const loggedUser = await loginService.login({ username, password })
      const normalizedUser = { ...loggedUser, id: loggedUser.id || loggedUser._id }
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(normalizedUser))
      blogService.setToken(normalizedUser.token)
      setUser(normalizedUser)
      setUsername('')
      setPassword('')
      showNotification('Login successful', 'success')
      navigate('/')
    } catch (exception) {
      showNotification(exception.response?.data?.error || 'Login failed', 'error')
    }
  }

  const handleLogout = () => {
    setUser(null)
    blogService.setToken(null)
    window.localStorage.removeItem('loggedBlogappUser')
    showNotification('Logged out', 'success')
    navigate('/')
  }

  const handleCreate = async (blogObject) => {
    try {
      const createdBlog = await blogService.create(blogObject)
      setBlogs(prev => prev.concat(createdBlog))
      showNotification(`A new blog "${createdBlog.title}" by ${createdBlog.author} added`, 'success')
      navigate('/')
    } catch (exception) {
      showNotification(exception.response?.data?.error || 'Blog creation failed', 'error')
    }
  }

  const handleLike = async (blog) => {
    const userId = typeof blog.user === 'object' ? blog.user.id : blog.user
    const updatedBlog = {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes + 1,
      user: userId,
    }
    const returnedBlog = await blogService.update(blog.id, updatedBlog)
    setBlogs(prev => prev.map(b => (b.id === blog.id ? returnedBlog : b)))
  }

  const handleDelete = async (id) => {
    const blog = blogs.find(b => b.id === id)
    if (!window.confirm(`Delete "${blog.title}" by ${blog.author}?`)) return
    try {
      await blogService.remove(id)
      setBlogs(prev => prev.filter(b => b.id !== id))
      showNotification('Blog deleted', 'success')
      navigate('/')
    } catch (exception) {
      showNotification(exception.response?.data?.error || 'Failed to delete blog', 'error')
    }
  }

  // ── Render ───────────────────────────────────────

  return (
    <div>
      <Navigation user={user} handleLogout={handleLogout} />

      <Container maxWidth="md">
        <Notification notification={notification} />

        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />

          <Route
            path="/login"
            element={
              <LoginView
                username={username}
                password={password}
                setUsername={setUsername}
                setPassword={setPassword}
                handleLogin={handleLogin}
              />
            }
          />

          <Route
            path="/create"
            element={
              user
                ? <BlogForm createBlog={handleCreate} />
                : <Navigate replace to="/login" />
            }
          />

          <Route
            path="/blogs/:id"
            element={
              <BlogView
                blog={blogToShow}
                handleLike={handleLike}
                handleDelete={handleDelete}
                currentUser={user}
              />
            }
          />
        </Routes>
      </Container>
    </div>
  )
}

export default App