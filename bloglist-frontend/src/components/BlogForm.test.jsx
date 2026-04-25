/* eslint-disable no-undef */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

// =============================================
// 5.16: Blog form calls handler with correct data
// =============================================
describe('5.16: BlogForm', () => {
  test('calls createBlog with correct details when form is submitted', async () => {
    const mockCreateBlog = vi.fn()
    const user = userEvent.setup()

    render(<BlogForm createBlog={mockCreateBlog} />)

    // ✅ Find input fields
    const titleInput = screen.getByPlaceholderText('title')
    const authorInput = screen.getByPlaceholderText('author')
    const urlInput = screen.getByPlaceholderText('url')
    const submitButton = screen.getByText('create')

    // ✅ Type into each field
    await user.type(titleInput, 'Testing React Forms')
    await user.type(authorInput, 'Test Author')
    await user.type(urlInput, 'http://testurl.com')

    // ✅ Submit the form
    await user.click(submitButton)

    // ✅ Check handler was called once
    expect(mockCreateBlog.mock.calls).toHaveLength(1)

    // ✅ Check handler was called with correct data
    expect(mockCreateBlog.mock.calls[0][0]).toEqual({
      title: 'Testing React Forms',
      author: 'Test Author',
      url: 'http://testurl.com'
    })
  })
})