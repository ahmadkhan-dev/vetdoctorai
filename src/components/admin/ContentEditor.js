// src/components/admin/ContentEditor.jsx
import React from "react";
import { Editor } from "@tinymce/tinymce-react";

const ContentEditor = ({ value, onChange }) => {
  return (
    <Editor
      apiKey="31axo2vnyambn8dn5i2ceuy919xgfxcbz30oxjd6k002j3yr" //
      value={value}
      init={{
        height: 300,
        menubar: false,
        plugins: [
          "advlist autolink lists link image charmap preview anchor",
          "searchreplace visualblocks code fullscreen",
          "insertdatetime media table paste code help wordcount",
        ],
        toolbar:
          "undo redo | formatselect | fontsizeselect | forecolor backcolor | " +
          "bold italic underline | alignleft aligncenter alignright alignjustify | " +
          "bullist numlist outdent indent | removeformat | help",
        fontsize_formats: "8pt 10pt 12pt 14pt 18pt 24pt 36pt",
      }}
      onEditorChange={onChange}
    />
  );
};

export default ContentEditor;
