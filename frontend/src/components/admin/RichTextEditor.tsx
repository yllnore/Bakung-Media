'use client';

import React, { useCallback, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { 
  Bold, Italic, Underline as UnderlineIcon, 
  Heading1, Heading2, Quote, List, ListOrdered, 
  Link as LinkIcon, Image as ImageIcon, Undo, Redo 
} from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  className?: string;
}

export default function RichTextEditor({ content, onChange, className = '' }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
      }),
      Image,
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: `prose prose-lg max-w-none focus:outline-none min-h-[500px] p-6 text-ink-soft font-serif prose-headings:font-display prose-headings:font-bold prose-headings:text-ink prose-p:leading-relaxed prose-a:text-accent prose-a:no-underline hover:prose-a:text-orange-700 prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:bg-paper-warm prose-blockquote:text-gray-700 prose-blockquote:font-style-italic prose-blockquote:py-2 prose-blockquote:px-6 prose-img:rounded-lg prose-img:shadow-md ${className}`.replace(/\s+/g, ' ').trim(),
      },
    },
  });

  // Handle external content updates (like loading old content)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      // This check is important to prevent infinite loops when user types
      // Only set content if the external content completely differs from current HTML
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const addImage = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('URL Gambar');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border border-rule overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-paper-warm/50 border-b border-rule sticky top-0 z-10">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('bold') ? 'bg-paper-dark text-ink font-bold' : 'text-ink-soft'}`}
          title="Bold"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('italic') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Italic"
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('underline') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Underline"
        >
          <UnderlineIcon size={16} />
        </button>
        <div className="w-px h-6 bg-rule mx-1" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('heading', { level: 1 }) ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Heading 1"
        >
          <Heading1 size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Heading 2"
        >
          <Heading2 size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('blockquote') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Quote"
        >
          <Quote size={16} />
        </button>
        <div className="w-px h-6 bg-rule mx-1" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('bulletList') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Bullet List"
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('orderedList') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Numbered List"
        >
          <ListOrdered size={16} />
        </button>
        <div className="w-px h-6 bg-rule mx-1" />
        <button
          type="button"
          onClick={setLink}
          className={`p-2 rounded hover:bg-paper-dark transition-colors ${editor.isActive('link') ? 'bg-paper-dark text-ink' : 'text-ink-soft'}`}
          title="Link"
        >
          <LinkIcon size={16} />
        </button>
        <button
          type="button"
          onClick={addImage}
          className={`p-2 rounded hover:bg-paper-dark transition-colors text-ink-soft`}
          title="Image"
        >
          <ImageIcon size={16} />
        </button>
        <div className="w-px h-6 bg-rule mx-1" />
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors text-ink-soft disabled:opacity-30`}
          title="Undo"
        >
          <Undo size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className={`p-2 rounded hover:bg-paper-dark transition-colors text-ink-soft disabled:opacity-30`}
          title="Redo"
        >
          <Redo size={16} />
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-white" onClick={() => editor.commands.focus()}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
