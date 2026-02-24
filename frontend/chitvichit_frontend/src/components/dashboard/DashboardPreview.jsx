import { useState, useEffect } from 'react'
import Plot from 'react-plotly.js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, RefreshCw, Loader2 } from 'lucide-react'

const DashboardPreview = ({ dashboardConfig, currentDataset, onExitPreview }) => {
  const [renderedComponents, setRenderedComponents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    renderDashboard()
  }, [dashboardConfig, currentDataset])

  const renderDashboard = async () => {
    if (!dashboardConfig.id && dashboardConfig.layout.components.length === 0) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // If dashboard has an ID, use the render endpoint
      if (dashboardConfig.id) {
        const response = await fetch(`/api/dashboard/${dashboardConfig.id}/render`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            filters: {} // Add filter support later
          }),
        })

        if (response.ok) {
          const data = await response.json()
          setRenderedComponents(data.components)
        } else {
          throw new Error('Failed to render dashboard')
        }
      } else {
        // For unsaved dashboards, render components individually
        const components = []
        for (const component of dashboardConfig.layout.components) {
          try {
            const renderedComponent = await renderComponent(component)
            components.push(renderedComponent)
          } catch (error) {
            components.push({
              ...component,
              error: error.message
            })
          }
        }
        setRenderedComponents(components)
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const renderComponent = async (component) => {
    const { type, config } = component

    if (type === 'text_widget') {
      return {
        ...component,
        data: {
          content: config.content || 'Text content...',
          fontSize: config.fontSize || 'medium',
          alignment: config.alignment || 'left'
        }
      }
    }

    if (type === 'metric_card') {
      // For preview, show placeholder data
      return {
        ...component,
        data: {
          value: 123456,
          title: config.title || 'Metric',
          format: config.format || 'number'
        }
      }
    }

    if (['line_chart', 'bar_chart', 'scatter_chart', 'pie_chart'].includes(type)) {
      try {
        const response = await fetch('/api/viz/chart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dataset_id: currentDataset.id,
            chart_type: type.replace('_chart', ''),
            x_column: config.x_column,
            y_column: config.y_column,
            color_column: config.color_column,
            title: config.title
          }),
        })

        if (response.ok) {
          const data = await response.json()
          return {
            ...component,
            data: data.chart
          }
        } else {
          throw new Error('Failed to create chart')
        }
      } catch (error) {
        return {
          ...component,
          error: error.message
        }
      }
    }

    if (type === 'data_table') {
      // For preview, show sample data
      const sampleData = currentDataset.preview || []
      const columns = config.columns || currentDataset.columns.slice(0, 5)
      
      return {
        ...component,
        data: {
          columns: columns,
          rows: sampleData.slice(0, config.limit || 10)
        }
      }
    }

    return component
  }

  const formatValue = (value, format) => {
    if (typeof value !== 'number') return value

    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD'
        }).format(value)
      case 'percentage':
        return `${(value * 100).toFixed(1)}%`
      default:
        return new Intl.NumberFormat('en-US').format(value)
    }
  }

  const renderComponentContent = (component) => {
    if (component.error) {
      return (
        <div className="flex items-center justify-center h-full text-red-600">
          <p className="text-sm">Error: {component.error}</p>
        </div>
      )
    }

    switch (component.type) {
      case 'metric_card':
        return (
          <div className="text-center h-full flex flex-col justify-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {formatValue(component.data?.value, component.data?.format)}
            </div>
            <div className="text-sm text-gray-600">
              {component.data?.title}
            </div>
          </div>
        )

      case 'line_chart':
      case 'bar_chart':
      case 'scatter_chart':
      case 'pie_chart':
        if (component.data) {
          return (
            <Plot
              data={component.data.data}
              layout={{
                ...component.data.layout,
                autosize: true,
                margin: { l: 40, r: 40, t: 40, b: 40 }
              }}
              config={{
                responsive: true,
                displayModeBar: false,
                displaylogo: false,
              }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler={true}
            />
          )
        }
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p className="text-sm">Chart preview</p>
          </div>
        )

      case 'data_table':
        const tableData = component.data || {}
        const columns = tableData.columns || []
        const rows = tableData.rows || []

        return (
          <div className="h-full overflow-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  {columns.map((column) => (
                    <th key={column} className="px-3 py-2 text-left font-medium text-gray-700">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-t">
                    {columns.map((column) => (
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
        )

      case 'text_widget':
        const textData = component.data || {}
        const fontSize = {
          small: 'text-sm',
          medium: 'text-base',
          large: 'text-lg',
          xl: 'text-xl'
        }[textData.fontSize] || 'text-base'
        
        const alignment = {
          left: 'text-left',
          center: 'text-center',
          right: 'text-right'
        }[textData.alignment] || 'text-left'

        return (
          <div className={`h-full p-4 ${fontSize} ${alignment}`}>
            {textData.content || 'Text content...'}
          </div>
        )

      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p className="text-sm">Component preview</p>
          </div>
        )
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Preview</h1>
          <Button variant="outline" onClick={onExitPreview}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Builder
          </Button>
        </div>
        
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Rendering dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Preview</h1>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={renderDashboard}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
            <Button variant="outline" onClick={onExitPreview}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Builder
            </Button>
          </div>
        </div>
        
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-red-800 font-medium">Failed to render dashboard</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{dashboardConfig.name}</h1>
          {dashboardConfig.description && (
            <p className="text-gray-600 mt-1">{dashboardConfig.description}</p>
          )}
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={renderDashboard}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={onExitPreview}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Builder
          </Button>
        </div>
      </div>

      {/* Dashboard Info */}
      <div className="flex items-center space-x-4">
        <Badge variant="secondary">
          {renderedComponents.length} components
        </Badge>
        {currentDataset && (
          <Badge variant="outline">
            Dataset: {currentDataset.name}
          </Badge>
        )}
      </div>

      {/* Dashboard Grid */}
      {renderedComponents.length > 0 ? (
        <div className="grid grid-cols-12 gap-4 auto-rows-[60px]">
          {renderedComponents.map((component) => (
            <Card
              key={component.id}
              className="overflow-hidden"
              style={{
                gridColumn: `span ${component.position?.w || 4}`,
                gridRow: `span ${component.position?.h || 3}`
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  {component.config?.title || component.type.replace('_', ' ')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 h-full">
                {renderComponentContent(component)}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12">
            <div className="text-center">
              <p className="text-gray-600">No components to display</p>
              <Button variant="outline" onClick={onExitPreview} className="mt-4">
                Add Components
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default DashboardPreview

