import { useState } from 'react'
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper
} from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = async (event) => {
    event.preventDefault()

    await createBlog({
      title,
      author,
      url
    })

    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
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
          maxWidth: 500
        }}
      >
        <Typography variant="h5" component="h2" gutterBottom>
          Create new blog
        </Typography>

        <Box
          component="form"
          onSubmit={addBlog}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <TextField
            label="title"
            placeholder="title"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
            fullWidth
          />

          <TextField
            label="author"
            placeholder="author"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
            fullWidth
          />

          <TextField
            label="url"
            placeholder="url"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
            fullWidth
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
          >
            create
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}

export default BlogForm