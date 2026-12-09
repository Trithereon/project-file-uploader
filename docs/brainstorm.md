# Brainstorm

## Where to start

1. Set up prisma, postgres, index.js, basic views
2. Set up session based authentication using passport and Prisma session store library.
3. Integrate multer middleware for multiple file uploads.
4. Add folders to the storage. Users must be able to CRUD the folders.
5. Users should be able to select files to download and to see file info details.
6. Add logic to upload files, stored in the database or in Supabase storage, then store just the file URL in the database.
7. Add validation for file uploads (size limit, block certain types...)
8. Add share folder functionality.

## Roadblocks

- Tables are a nightmare to style. I need to display my files and folders in a grid layout instead. It will be so much easier.
  - Actually, the table is great for displaying simple and predictable data, so I'll just move certain buttons to a bar placed above the table.
