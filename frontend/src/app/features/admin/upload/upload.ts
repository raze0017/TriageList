import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-upload',
  template: `
    <div class="space-y-6">
      <h1 class="text-2xl font-bold text-slate-800">Upload Resumes</h1>
      <p class="text-slate-500">
        Feature under development. Drag and drop PDF files here to process them.
      </p>

      <div
        class="border-2 border-dashed border-slate-200 rounded-xl p-12 text-center bg-white shadow-sm hover:border-[#0284C7] transition duration-300"
      >
        <p class="text-slate-400">Click to upload or drag files here</p>
      </div>
    </div>
  `,
})
export class AdminUpload {}
