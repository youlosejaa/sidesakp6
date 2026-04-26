'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Upload,
  X,
  FileText,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Trash2,
} from 'lucide-react'

interface ServiceType {
  id: string
  name: string
  code: string
  description: string | null
  requirements: string | null
}

interface UploadedFile {
  file: File
  preview?: string
  uploading: boolean
  progress: number
  uploaded: boolean
  documentId?: string
}

const STEP_TITLES = [
  'Pilih Layanan',
  'Isi Formulir',
  'Unggah Dokumen',
  'Tinjau & Kirim',
]

export function NewRequestForm() {
  const navigate = useAppStore((s) => s.navigate)
  const [currentStep, setCurrentStep] = useState(0)
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([])
  const [loadingTypes, setLoadingTypes] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submittedId, setSubmittedId] = useState<string | null>(null)
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Step 1: Service type selection
  const [selectedServiceTypeId, setSelectedServiceTypeId] = useState('')

  // Step 2: Form data
  const [formData, setFormData] = useState({
    nama: '',
    nik: '',
    alamat: '',
    noHp: '',
    keterangan: '',
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Step 3: Uploaded files
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  // Step 4: Notes
  const [notes, setNotes] = useState('')

  const selectedServiceType = serviceTypes.find((st) => st.id === selectedServiceTypeId)

  // Fetch service types
  useEffect(() => {
    async function fetchServiceTypes() {
      try {
        const res = await fetch('/api/service-types')
        if (res.ok) {
          const data = await res.json()
          if (data.success) {
            setServiceTypes(data.data)
          }
        }
      } catch (err) {
        console.error('Error fetching service types:', err)
      } finally {
        setLoadingTypes(false)
      }
    }
    fetchServiceTypes()
  }, [])

  // Validate step
  const validateStep = useCallback((step: number): boolean => {
    if (step === 0) {
      if (!selectedServiceTypeId) {
        setError('Pilih jenis layanan terlebih dahulu')
        return false
      }
    }
    if (step === 1) {
      const errors: Record<string, string> = {}
      if (!formData.nama.trim()) errors.nama = 'Nama lengkap harus diisi'
      if (!formData.nik.trim()) {
        errors.nik = 'NIK harus diisi'
      } else if (!/^\d{16}$/.test(formData.nik.trim())) {
        errors.nik = 'NIK harus 16 digit angka'
      }
      if (!formData.alamat.trim()) errors.alamat = 'Alamat harus diisi'
      if (!formData.noHp.trim()) {
        errors.noHp = 'No. HP harus diisi'
      } else if (!/^(\+62|62|0)\d{8,13}$/.test(formData.noHp.trim().replace(/[\s-]/g, ''))) {
        errors.noHp = 'Format No. HP tidak valid'
      }
      setFormErrors(errors)
      if (Object.keys(errors).length > 0) {
        setError('Harap lengkapi semua field yang wajib diisi')
        return false
      }
    }
    setError(null)
    return true
  }, [selectedServiceTypeId, formData])

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3))
    }
  }

  const handlePrev = () => {
    setError(null)
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const handleGoToStep = (step: number) => {
    if (step < currentStep) {
      setError(null)
      setCurrentStep(step)
    }
  }

  // File handling
  const handleFileAdd = (files: FileList) => {
    const newFiles: UploadedFile[] = Array.from(files)
      .filter((file) => {
        const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
        if (!validTypes.includes(file.type)) {
          setError(`Format file "${file.name}" tidak didukung. Hanya PDF, JPG, dan PNG.`)
          return false
        }
        if (file.size > 10 * 1024 * 1024) {
          setError(`Ukuran file "${file.name}" melebihi 10MB`)
          return false
        }
        return true
      })
      .map((file) => ({
        file,
        uploading: false,
        progress: 0,
        uploaded: false,
      }))

    if (newFiles.length > 0) {
      setError(null)
      setUploadedFiles((prev) => [...prev, ...newFiles])
    }
  }

  const handleFileRemove = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files) {
      handleFileAdd(e.dataTransfer.files)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  // Submit
  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)

    try {
      // Create the service request
      const res = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceTypeId: selectedServiceTypeId,
          formData,
          notes: notes || null,
        }),
      })

      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Gagal membuat permohonan')
        setSubmitting(false)
        return
      }

      const newRequestId = data.data.id
      const newRequestReqId = data.data.requestId
      setSubmittedId(newRequestId)
      setSubmittedRequestId(newRequestReqId)

      // Upload files if any
      for (let i = 0; i < uploadedFiles.length; i++) {
        const uf = uploadedFiles[i]
        setUploadedFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, uploading: true, progress: 0 } : f))
        )

        const fileFormData = new FormData()
        fileFormData.append('file', uf.file)
        fileFormData.append('serviceRequestId', newRequestId)
        fileFormData.append('fileType', 'requirement')

        // Simulate progress
        const progressInterval = setInterval(() => {
          setUploadedFiles((prev) =>
            prev.map((f, idx) =>
              idx === i ? { ...f, progress: Math.min(f.progress + 20, 90) } : f
            )
          )
        }, 200)

        try {
          const uploadRes = await fetch('/api/upload', {
            method: 'POST',
            body: fileFormData,
          })

          clearInterval(progressInterval)

          if (uploadRes.ok) {
            const uploadData = await uploadRes.json()
            setUploadedFiles((prev) =>
              prev.map((f, idx) =>
                idx === i
                  ? { ...f, uploading: false, progress: 100, uploaded: true, documentId: uploadData.data?.id }
                  : f
              )
            )
          } else {
            setUploadedFiles((prev) =>
              prev.map((f, idx) => (idx === i ? { ...f, uploading: false, progress: 0 } : f))
            )
          }
        } catch {
          clearInterval(progressInterval)
          setUploadedFiles((prev) =>
            prev.map((f, idx) => (idx === i ? { ...f, uploading: false, progress: 0 } : f))
          )
        }
      }
    } catch (err) {
      console.error('Submit error:', err)
      setError('Terjadi kesalahan saat mengirim permohonan')
    } finally {
      setSubmitting(false)
    }
  }

  // Success screen
  if (submittedId) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 mb-6">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Permohonan Berhasil Dikirim!</h2>
        <p className="text-gray-500 mb-4">
          Permohonan Anda telah berhasil dibuat dan akan segera diproses.
        </p>
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-500">ID Permohonan</p>
          <p className="text-lg font-bold text-emerald-700">{submittedRequestId}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => navigate('request-detail', { id: submittedId })}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <FileText className="h-4 w-4 mr-2" />
            Lihat Detail
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('my-requests')}
            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          >
            Lihat Semua Permohonan
          </Button>
        </div>
      </div>
    )
  }

  const progressValue = ((currentStep + 1) / 4) * 100

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('dashboard')}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Kembali
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buat Permohonan Baru</h1>
          <p className="text-gray-500 mt-1">Isi formulir untuk mengajukan permohonan layanan</p>
        </div>
      </div>

      {/* Step Indicator */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            {STEP_TITLES.map((title, index) => (
              <button
                key={index}
                onClick={() => handleGoToStep(index)}
                className="flex flex-col items-center gap-1.5 flex-1"
              >
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                    index < currentStep
                      ? 'bg-emerald-600 text-white'
                      : index === currentStep
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {index < currentStep ? (
                    <Check className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={`text-[10px] sm:text-xs font-medium text-center leading-tight ${
                    index <= currentStep ? 'text-emerald-700' : 'text-gray-400'
                  }`}
                >
                  {title}
                </span>
              </button>
            ))}
          </div>
          <Progress value={progressValue} className="h-2" />
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Step Content */}
      {currentStep === 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Pilih Jenis Layanan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingTypes ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="serviceType">Jenis Layanan *</Label>
                  <Select
                    value={selectedServiceTypeId}
                    onValueChange={(val) => {
                      setSelectedServiceTypeId(val)
                      setError(null)
                    }}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Pilih jenis layanan..." />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceTypes.map((st) => (
                        <SelectItem key={st.id} value={st.id}>
                          {st.name} ({st.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedServiceType && (
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-4 space-y-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {selectedServiceType.name}
                      </h4>
                      {selectedServiceType.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedServiceType.description}
                        </p>
                      )}
                    </div>
                    {selectedServiceType.requirements && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-1">
                          Persyaratan:
                        </h5>
                        <p className="text-sm text-gray-600 whitespace-pre-line">
                          {selectedServiceType.requirements}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {currentStep === 1 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Isi Formulir</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama Lengkap *</Label>
              <Input
                id="nama"
                value={formData.nama}
                onChange={(e) => {
                  setFormData({ ...formData, nama: e.target.value })
                  if (formErrors.nama) setFormErrors({ ...formErrors, nama: '' })
                }}
                placeholder="Masukkan nama lengkap"
                className={`mt-1.5 ${formErrors.nama ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
              />
              {formErrors.nama && (
                <p className="text-sm text-red-600 mt-1">{formErrors.nama}</p>
              )}
            </div>

            <div>
              <Label htmlFor="nik">NIK (Nomor Induk Kependudukan) *</Label>
              <Input
                id="nik"
                value={formData.nik}
                onChange={(e) => {
                  setFormData({ ...formData, nik: e.target.value.replace(/\D/g, '').slice(0, 16) })
                  if (formErrors.nik) setFormErrors({ ...formErrors, nik: '' })
                }}
                placeholder="16 digit NIK"
                maxLength={16}
                className={`mt-1.5 ${formErrors.nik ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
              />
              {formErrors.nik && (
                <p className="text-sm text-red-600 mt-1">{formErrors.nik}</p>
              )}
            </div>

            <div>
              <Label htmlFor="alamat">Alamat Lengkap *</Label>
              <Textarea
                id="alamat"
                value={formData.alamat}
                onChange={(e) => {
                  setFormData({ ...formData, alamat: e.target.value })
                  if (formErrors.alamat) setFormErrors({ ...formErrors, alamat: '' })
                }}
                placeholder="Masukkan alamat lengkap"
                rows={3}
                className={`mt-1.5 ${formErrors.alamat ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
              />
              {formErrors.alamat && (
                <p className="text-sm text-red-600 mt-1">{formErrors.alamat}</p>
              )}
            </div>

            <div>
              <Label htmlFor="noHp">No. HP *</Label>
              <Input
                id="noHp"
                value={formData.noHp}
                onChange={(e) => {
                  setFormData({ ...formData, noHp: e.target.value })
                  if (formErrors.noHp) setFormErrors({ ...formErrors, noHp: '' })
                }}
                placeholder="Contoh: 081234567890"
                className={`mt-1.5 ${formErrors.noHp ? 'border-red-300 focus-visible:ring-red-200' : ''}`}
              />
              {formErrors.noHp && (
                <p className="text-sm text-red-600 mt-1">{formErrors.noHp}</p>
              )}
            </div>

            <div>
              <Label htmlFor="keterangan">Keterangan / Keperluan</Label>
              <Textarea
                id="keterangan"
                value={formData.keterangan}
                onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                placeholder="Jelaskan keperluan Anda (opsional)"
                rows={3}
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 2 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Unggah Dokumen Pendukung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="border-2 border-dashed border-gray-200 rounded-lg p-6 sm:p-8 text-center hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.multiple = true
                input.accept = '.pdf,.jpg,.jpeg,.png'
                input.onchange = (e) => {
                  const files = (e.target as HTMLInputElement).files
                  if (files) handleFileAdd(files)
                }
                input.click()
              }}
            >
              <Upload className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-600">
                Seret & lepas file di sini, atau klik untuk memilih file
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PDF, JPG, PNG (Maks. 10MB per file)
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                {uploadedFiles.map((uf, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <FileText className="h-5 w-5 text-gray-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {uf.file.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {(uf.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      {(uf.uploading || uf.uploaded) && (
                        <Progress value={uf.progress} className="h-1.5 mt-1" />
                      )}
                    </div>
                    {uf.uploaded ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    ) : uf.uploading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-emerald-600 shrink-0" />
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleFileRemove(index)
                        }}
                        className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-400">
              Unggah dokumen pendukung seperti KTP, KK, surat pengantar, dll.
              File akan diunggah setelah permohonan dibuat.
            </p>
          </CardContent>
        </Card>
      )}

      {currentStep === 3 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Tinjau & Kirim</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Service Type Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Jenis Layanan</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep(0)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-7 px-2"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Ubah
                </Button>
              </div>
              <p className="text-sm text-gray-700">{selectedServiceType?.name} ({selectedServiceType?.code})</p>
              {selectedServiceType?.description && (
                <p className="text-xs text-gray-500 mt-1">{selectedServiceType.description}</p>
              )}
            </div>

            {/* Form Data Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Data Formulir</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep(1)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-7 px-2"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Ubah
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Nama Lengkap:</span>
                  <p className="font-medium text-gray-900">{formData.nama}</p>
                </div>
                <div>
                  <span className="text-gray-500">NIK:</span>
                  <p className="font-medium text-gray-900">{formData.nik}</p>
                </div>
                <div>
                  <span className="text-gray-500">No. HP:</span>
                  <p className="font-medium text-gray-900">{formData.noHp}</p>
                </div>
                <div>
                  <span className="text-gray-500">Alamat:</span>
                  <p className="font-medium text-gray-900">{formData.alamat}</p>
                </div>
                {formData.keterangan && (
                  <div className="sm:col-span-2">
                    <span className="text-gray-500">Keterangan:</span>
                    <p className="font-medium text-gray-900">{formData.keterangan}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Documents Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Dokumen Pendukung</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep(2)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-7 px-2"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Ubah
                </Button>
              </div>
              {uploadedFiles.length === 0 ? (
                <p className="text-sm text-gray-500">Tidak ada dokumen diunggah</p>
              ) : (
                <div className="space-y-1.5">
                  {uploadedFiles.map((uf, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{uf.file.name}</span>
                      <span className="text-gray-400">
                        ({(uf.file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes">Catatan Tambahan</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambahkan catatan jika diperlukan (opsional)"
                rows={2}
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={currentStep === 0 ? () => navigate('dashboard') : handlePrev}
          disabled={submitting}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {currentStep === 0 ? 'Batal' : 'Kembali'}
        </Button>

        {currentStep < 3 ? (
          <Button
            onClick={handleNext}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Selanjutnya
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Kirim Permohonan
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
