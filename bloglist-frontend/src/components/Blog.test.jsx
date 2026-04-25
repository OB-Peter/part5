import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import BlogView from './BlogView'

const blog = {
  id: '1',
  title: 'Test Blog Title',
  author: 'Test Author',
  url: 'http://testblog.com',
  likes: 7,
  user: { id: 'user1', name: 'Blog Owner', username: 'owner' }
}

const owner     = { id: 'user1', name: 'Blog Owner', username: 'owner' }
const otherUser = { id: 'user2', name: 'Other User', username: 'other' }

// helper — BlogView uses no hooks that need Router, but wrap anyway for safety
const renderBlogView = (currentUser) =>
  render(
    <MemoryRouter>
      <BlogView
        blog={blog}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
        currentUser={currentUser}
      />
    </MemoryRouter>
  )

describe('BlogView', () => {
  test('shows title, author, url and likes to unauthenticated users', () => {
    renderBlogView(null)

    expect(screen.getByText('Test Blog Title')).toBeDefined()
    expect(screen.getByText('Test Author')).toBeDefined()
    expect(screen.getByText('http://testblog.com')).toBeDefined()
    expect(screen.getByText(/likes 7/i)).toBeDefined()
  })

  test('no buttons shown to unauthenticated users', () => {
    renderBlogView(null)

    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull()
  })

  test('authenticated non-owner sees like button but not delete', () => {
    renderBlogView(otherUser)

    expect(screen.getByRole('button', { name: /like/i })).toBeDefined()
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull()
  })

  test('blog creator sees both like and delete buttons', () => {
    renderBlogView(owner)

    expect(screen.getByRole('button', { name: /like/i })).toBeDefined()
    expect(screen.getByRole('button', { name: /delete/i })).toBeDefined()
  })

  test('clicking like calls handleLike once', async () => {
    const mockLike = vi.fn()
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <BlogView
          blog={blog}
          handleLike={mockLike}
          handleDelete={vi.fn()}
          currentUser={otherUser}
        />
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: /like/i }))
    expect(mockLike).toHaveBeenCalledTimes(1)
  })
})