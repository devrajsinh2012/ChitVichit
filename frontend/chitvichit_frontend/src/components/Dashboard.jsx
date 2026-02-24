import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Link } from 'react-router-dom'
import { Upload, BarChart3, Database, TrendingUp } from 'lucide-react'

const Dashboard = ({ datasets, currentDataset, setCurrentDataset }) => {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDatasets()
  }, [])

  const fetchDatasets = async () => {
    try {
      const response = await fetch('/api/data/datasets')
      if (response.ok) {
        const data = await response.json()
        // Update datasets if needed
      }
    } catch (error) {
      console.error('Error fetching datasets:', error)
    }
  }

  const generateInsights = async (datasetId) => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/data-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dataset_id: datasetId }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setInsights(data.insights)
      }
    } catch (error) {
      console.error('Error generating insights:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to chitvichitAI
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Your AI-powered data visualization platform
        </p>
        
        {datasets.length === 0 ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-2xl mx-auto">
            <Upload className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Get Started
            </h3>
            <p className="text-blue-700 mb-4">
              Upload your first dataset to begin creating amazing visualizations
            </p>
            <Link to="/upload">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Upload Data
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            <Link to="/upload">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <Upload className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Upload Data</h3>
                  <p className="text-sm text-gray-600">Add new datasets</p>
                </CardContent>
              </Card>
            </Link>
            
            <Link to="/visualize">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <BarChart3 className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Create Charts</h3>
                  <p className="text-sm text-gray-600">Build visualizations</p>
                </CardContent>
              </Card>
            </Link>
            
            <Link to="/ai-chat">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-semibold">AI Insights</h3>
                  <p className="text-sm text-gray-600">Get AI-powered analysis</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        )}
      </div>

      {/* Datasets Section */}
      {datasets.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Datasets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {datasets.map((dataset) => (
              <Card 
                key={dataset.id} 
                className={`cursor-pointer transition-all ${
                  currentDataset?.id === dataset.id 
                    ? 'ring-2 ring-blue-500 bg-blue-50' 
                    : 'hover:shadow-lg'
                }`}
                onClick={() => setCurrentDataset(dataset)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{dataset.name}</span>
                    <Database className="h-5 w-5 text-gray-500" />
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
                    onClick={(e) => {
                      e.stopPropagation()
                      generateInsights(dataset.id)
                    }}
                    disabled={loading}
                  >
                    {loading ? 'Generating...' : 'Generate Insights'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Insights Section */}
      {insights.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    {insight.type === 'statistic' && '📊 Statistics'}
                    {insight.type === 'outlier' && '⚠️ Outliers'}
                    {insight.type === 'category' && '📋 Categories'}
                    {insight.type === 'missing' && '❓ Missing Data'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700">{insight.insight}</p>
                  {insight.column && (
                    <Badge variant="outline" className="mt-2">
                      {insight.column}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

