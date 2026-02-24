import { useState, useEffect } from 'react'
import Plot from 'react-plotly.js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { BarChart3, Loader2, Sparkles } from 'lucide-react'

const Visualization = ({ currentDataset, datasets, setCurrentDataset }) => {
  const [chartConfig, setChartConfig] = useState({
    chart_type: 'scatter',
    x_column: '',
    y_column: '',
    color_column: '',
    title: ''
  })
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [chartTypes, setChartTypes] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const { toast } = useToast()

  useEffect(() => {
    fetchChartTypes()
  }, [])

  useEffect(() => {
    if (currentDataset) {
      fetchSuggestions()
    }
  }, [currentDataset])

  const fetchChartTypes = async () => {
    try {
      const response = await fetch('/api/viz/chart-types')
      if (response.ok) {
        const data = await response.json()
        setChartTypes(data)
      }
    } catch (error) {
      console.error('Error fetching chart types:', error)
    }
  }

  const fetchSuggestions = async () => {
    if (!currentDataset) return
    
    try {
      const response = await fetch('/api/ai/suggest-visualizations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dataset_id: currentDataset.id }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.suggestions)
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error)
    }
  }

  const createChart = async () => {
    if (!currentDataset) {
      toast({
        title: "No Dataset Selected",
        description: "Please select a dataset first",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/viz/chart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataset_id: currentDataset.id,
          ...chartConfig
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setChartData(data.chart)
        toast({
          title: "Chart Created",
          description: "Your visualization has been generated successfully",
        })
      } else {
        const error = await response.json()
        toast({
          title: "Chart Creation Failed",
          description: error.error || "Failed to create chart",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while creating the chart",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const applySuggestion = (suggestion) => {
    setChartConfig({
      chart_type: suggestion.chart_type,
      x_column: suggestion.x_column || '',
      y_column: suggestion.y_column || '',
      color_column: suggestion.color_column || '',
      title: suggestion.title || ''
    })
  }

  if (!currentDataset) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Dataset Selected</h2>
        <p className="text-gray-600 mb-6">
          Please select a dataset to start creating visualizations
        </p>
        <div className="space-y-2">
          <p className="text-sm text-gray-500">Available datasets:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {datasets.map((dataset) => (
              <Button
                key={dataset.id}
                variant="outline"
                onClick={() => setCurrentDataset(dataset)}
              >
                {dataset.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Visualization</h1>
        <p className="text-gray-600">
          Build interactive charts and graphs from your data
        </p>
      </div>

      {/* Dataset Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Current Dataset: {currentDataset.name}</span>
            <Badge variant="secondary">
              {currentDataset.shape[0]} rows × {currentDataset.shape[1]} columns
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1">
            {currentDataset.columns.map((column) => (
              <Badge key={column} variant="outline">
                {column}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Chart Configuration</CardTitle>
              <CardDescription>
                Configure your visualization settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="chart-type">Chart Type</Label>
                <Select
                  value={chartConfig.chart_type}
                  onValueChange={(value) => 
                    setChartConfig(prev => ({ ...prev, chart_type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select chart type" />
                  </SelectTrigger>
                  <SelectContent>
                    {chartTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="x-column">X-Axis Column</Label>
                <Select
                  value={chartConfig.x_column}
                  onValueChange={(value) => 
                    setChartConfig(prev => ({ ...prev, x_column: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select X column" />
                  </SelectTrigger>
                  <SelectContent>
                    {currentDataset.columns.map((column) => (
                      <SelectItem key={column} value={column}>
                        {column}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {chartConfig.chart_type !== 'histogram' && chartConfig.chart_type !== 'pie' && (
                <div>
                  <Label htmlFor="y-column">Y-Axis Column</Label>
                  <Select
                    value={chartConfig.y_column}
                    onValueChange={(value) => 
                      setChartConfig(prev => ({ ...prev, y_column: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Y column" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentDataset.columns.map((column) => (
                        <SelectItem key={column} value={column}>
                          {column}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="color-column">Color Column (Optional)</Label>
                <Select
                  value={chartConfig.color_column}
                  onValueChange={(value) => 
                    setChartConfig(prev => ({ ...prev, color_column: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select color column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {currentDataset.columns.map((column) => (
                      <SelectItem key={column} value={column}>
                        {column}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="title">Chart Title</Label>
                <Input
                  id="title"
                  value={chartConfig.title}
                  onChange={(e) => 
                    setChartConfig(prev => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter chart title"
                />
              </div>

              <Button 
                onClick={createChart} 
                disabled={loading || !chartConfig.x_column}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Chart...
                  </>
                ) : (
                  'Create Chart'
                )}
              </Button>
            </CardContent>
          </Card>

          {/* AI Suggestions */}
          {suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  <span>AI Suggestions</span>
                </CardTitle>
                <CardDescription>
                  Recommended visualizations for your data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => applySuggestion(suggestion)}
                  >
                    <h4 className="font-medium text-sm">{suggestion.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{suggestion.reason}</p>
                    <div className="flex space-x-1 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {suggestion.chart_type}
                      </Badge>
                      {suggestion.x_column && (
                        <Badge variant="outline" className="text-xs">
                          X: {suggestion.x_column}
                        </Badge>
                      )}
                      {suggestion.y_column && (
                        <Badge variant="outline" className="text-xs">
                          Y: {suggestion.y_column}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Chart Display */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Visualization</CardTitle>
              <CardDescription>
                Your generated chart will appear here
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartData ? (
                <div className="w-full">
                  <Plot
                    data={chartData.data}
                    layout={{
                      ...chartData.layout,
                      autosize: true,
                      responsive: true,
                    }}
                    config={{
                      responsive: true,
                      displayModeBar: true,
                      displaylogo: false,
                    }}
                    style={{ width: '100%', height: '500px' }}
                    useResizeHandler={true}
                  />
                </div>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Configure your chart settings and click "Create Chart" to generate a visualization
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Visualization

