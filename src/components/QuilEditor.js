'use client';

import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import '../style/QuillEditor.css';

export default function QuillEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const quillRef = useRef(null);
  const isUserTyping = useRef(false);

  // Uploads a content image to the server and inserts it with real alt text,
  // instead of Quill's default image-button behavior (reading the file as a
  // base64 data URI and embedding it directly in the content HTML). That
  // default was bloating post size hugely -- one existing post's content
  // hit 146,751 chars -- made image insertion feel slow with no upload
  // feedback, and left every content image with no alt attribute at all
  // (bad for SEO/accessibility, unlike the featured/gallery images which
  // already get alt={blog.title} in Blog.js / BlogDetails.js).
  function imageHandler() {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        alert('Image too large (max 5MB).');
        return;
      }
      const altText = window.prompt('Describe this image (used as its SEO/accessibility alt text):', '') || '';

      const quill = this.quill;
      const range = quill.getSelection(true) || { index: quill.getLength() };
      const placeholder = 'Uploading image…';
      quill.insertText(range.index, placeholder, { italic: true }, 'user');

      try {
        const formData = new FormData();
        formData.append('image', file);
        const res = await fetch('/api/blogs/upload-image', { method: 'POST', body: formData });
        if (!res.ok) throw new Error('Upload failed');
        const data = await res.json();
        const fullUrl = `${process.env.REACT_APP_IMAGE_BASE_URL || ''}${data.url}`;

        quill.deleteText(range.index, placeholder.length, 'user');
        quill.insertEmbed(range.index, 'image', fullUrl, 'user');
        quill.setSelection(range.index + 1, 0, 'silent');

        // insertEmbed has no alt-text option, so the attribute is set
        // directly on the DOM node it just created.
        const img = quill.root.querySelector(`img[src="${fullUrl}"]:not([alt])`);
        if (img) img.setAttribute('alt', altText);
      } catch (err) {
        quill.deleteText(range.index, placeholder.length, 'user');
        alert('Image upload failed. Please try again.');
      }
    };
  }

   // Define modules and formats
  const modules = {
    toolbar: {
      container: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ align: '' }, { align: 'center' }, { align: 'right' }, { align: 'justify' }],
        ['link', 'image', 'video'],
        [{ color: [] }, { background: [] }],
        ['clean'],
      ],
      handlers: { image: imageHandler },
    },
  };

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'indent',
    'align',
    'link',
    'image',
    'video',
    'color',
    'background',
  ];

  // Initialize Quill only once
  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        modules,
        formats,
        placeholder: 'Write something...',
      });

      // Set initial content
      if (value) {
        quillRef.current.root.innerHTML = value;
      }

      // Update React state on text change
      quillRef.current.on('text-change', (delta, oldDelta, source) => {
        if (source === 'user') {
          isUserTyping.current = true;
          const html = quillRef.current.root.innerHTML;
          onChange(html);
          // Reset flag after a short delay
          setTimeout(() => {
            isUserTyping.current = false;
          }, 100);
        }
      });
    }
  }, []); // Empty dependency array - only run once

  // Sync external value changes (only when not typing)
  useEffect(() => {
    if (quillRef.current && !isUserTyping.current) {
      const currentContent = quillRef.current.root.innerHTML;
      if (currentContent !== value && value !== undefined) {
        const selection = quillRef.current.getSelection();
        quillRef.current.root.innerHTML = value;
        if (selection) {
          quillRef.current.setSelection(selection);
        }
      }
    }
  }, [value]);

  return (
    <div className="quill-wrapper">
      <div ref={editorRef} />
    </div>
  );
}
