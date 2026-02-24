import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react'

const DataUpload = ({ datasets, setDatasets, setCurrentDataset }) => {
  const [uploading, setUploading] = useState(false)
  const [uploadedDataset, setUploadedDataset] = useState(null)
  const { toast } = useToast()

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/data/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setUploadedDataset(data)
        setDatasets(prev => [...prev, data])
        setCurrentDataset(data)
        
        toast({
          title: "Upload Successful",
          description: `${data.name} has been uploaded successfully.`,
        })
      } else {
        const error = await response.json()
        toast({
          title: "Upload Failed",
          description: error.error || "Failed to upload file",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Upload Error",
        description: "An error occurred while uploading the file",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }, [setDatasets, setCurrentDataset, toast])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false,
    disabled: uploading
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Data</h1>
        <p className="text-gray-600">
          Upload CSV or Excel files to start creating visualizations
        </p>
      </div>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Dataset</CardTitle>
          <CardDescription>
            Drag and drop your file here, or click to browse
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-blue-500 bg-blue-50'
                : uploading
                ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            <input {...getInputProps()} />
            
            {uploading ? (
              <div className="space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600">Uploading and processing...</p>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                {isDragActive ? (
                  <p className="text-blue-600">Drop the file here...</p>
                ) : (
                  <div>
                    <p className="text-gray-600">
                      Drag and drop a file here, or click to select
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Supports CSV, XLS, and XLSX files (max 16MB)
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upload Success */}
      {uploadedDataset && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              <span>Upload Successful</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-green-800">{uploadedDataset.name}</h3>
                <p className="text-green-700">
                  {uploadedDataset.shape[0]} rows × {uploadedDataset.shape[1]} columns
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-green-800 mb-2">Columns:</h4>
                <div className="flex flex-wrap gap-1">
                  {uploadedDataset.columns.map((column) => (
                    <Badge key={column} variant="secondary">
                      {column}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-green-800 mb-2">Preview:</h4>
                <div className="bg-white rounded border overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        {uploadedDataset.columns.map((column) => (
                          <th key={column} className="px-3 py-2 text-left font-medium text-gray-700">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {uploadedDataset.preview.slice(0, 3).map((row, index) => (
                        <tr key={index} className="border-t">
                          {uploadedDataset.columns.map((column) => (
                            <td key={column} className="px-3 py-2 text-gray-600">
                              {String(row[column] || '').substring(0, 50)}
                              {String(row[column] || '').length > 50 && '...'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button 
                  onClick={() => window.location.href = '/visualize'}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Create Visualization
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => window.location.href = '/ai-chat'}
                >
                  Ask AI About This Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Existing Datasets */}
      {datasets.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Existing Datasets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {datasets.map((dataset) => (
              <Card key={dataset.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <span className="truncate">{dataset.name}</span>
                  </CardTitle>
                  <CardDescription>
                    {dataset.shape[0]} rows × {dataset.shape[1]} columns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {dataset.columns.slice(0, 3).map((column) => (
                      <Badge key={column} variant="secondary" className="text-xs">
                        {column}
                      </Badge>
                    ))}
                    {dataset.columns.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{dataset.columns.length - 3} more
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setCurrentDataset(dataset)}
                    variant="outline"
                  >
                    Select Dataset
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default DataUpload

