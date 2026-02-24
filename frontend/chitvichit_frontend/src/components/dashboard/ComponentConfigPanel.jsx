import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { X, Settings } from 'lucide-react'

const ComponentConfigPanel = ({ component, currentDataset, onUpdateComponent, onClose }) => {
  const [config, setConfig] = useState(component.config || {})

  useEffect(() => {
    setConfig(component.config || {})
  }, [component])

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value }
    setConfig(newConfig)
    onUpdateComponent(component.id, { config: newConfig })
  }

  const renderConfigFields = () => {
    switch (component.type) {
      case 'metric_card':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={config.title || ''}
                onChange={(e) => handleConfigChange('title', e.target.value)}
                placeholder="Metric title"
              />
            </div>
            
            <div>
              <Label htmlFor="metric-column">Metric Column</Label>
              <Select
                value={config.metric_column || ''}
                onValueChange={(value) => handleConfigChange('metric_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="aggregation">Aggregation</Label>
              <Select
                value={config.aggregation || 'sum'}
                onValueChange={(value) => handleConfigChange('aggregation', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="mean">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="max">Maximum</SelectItem>
                  <SelectItem value="min">Minimum</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="format">Format</Label>
              <Select
                value={config.format || 'number'}
                onValueChange={(value) => handleConfigChange('format', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="currency">Currency</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )

      case 'line_chart':
      case 'bar_chart':
      case 'scatter_chart':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={config.title || ''}
                onChange={(e) => handleConfigChange('title', e.target.value)}
                placeholder="Chart title"
              />
            </div>

            <div>
              <Label htmlFor="x-column">X-Axis Column</Label>
              <Select
                value={config.x_column || ''}
                onValueChange={(value) => handleConfigChange('x_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select X column" />
                </SelectTrigger>
                <SelectContent>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="y-column">Y-Axis Column</Label>
              <Select
                value={config.y_column || ''}
                onValueChange={(value) => handleConfigChange('y_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Y column" />
                </SelectTrigger>
                <SelectContent>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="color-column">Color Column (Optional)</Label>
              <Select
                value={config.color_column || ''}
                onValueChange={(value) => handleConfigChange('color_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select color column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="show-legend"
                checked={config.show_legend !== false}
                onCheckedChange={(checked) => handleConfigChange('show_legend', checked)}
              />
              <Label htmlFor="show-legend">Show Legend</Label>
            </div>
          </div>
        )

      case 'pie_chart':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={config.title || ''}
                onChange={(e) => handleConfigChange('title', e.target.value)}
                placeholder="Chart title"
              />
            </div>

            <div>
              <Label htmlFor="x-column">Category Column</Label>
              <Select
                value={config.x_column || ''}
                onValueChange={(value) => handleConfigChange('x_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category column" />
                </SelectTrigger>
                <SelectContent>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="value-column">Value Column (Optional)</Label>
              <Select
                value={config.value_column || ''}
                onValueChange={(value) => handleConfigChange('value_column', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Auto-count if not selected" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Auto Count</SelectItem>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="show-values"
                checked={config.show_values !== false}
                onCheckedChange={(checked) => handleConfigChange('show_values', checked)}
              />
              <Label htmlFor="show-values">Show Values</Label>
            </div>
          </div>
        )

      case 'data_table':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={config.title || ''}
                onChange={(e) => handleConfigChange('title', e.target.value)}
                placeholder="Table title"
              />
            </div>

            <div>
              <Label>Columns to Display</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {currentDataset?.columns.map((column) => (
                  <div key={column} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`col-${column}`}
                      checked={(config.columns || []).includes(column)}
                      onChange={(e) => {
                        const currentColumns = config.columns || []
                        const newColumns = e.target.checked
                          ? [...currentColumns, column]
                          : currentColumns.filter(col => col !== column)
                        handleConfigChange('columns', newColumns)
                      }}
                      className="rounded"
                    />
                    <Label htmlFor={`col-${column}`} className="text-sm">
                      {column}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="limit">Row Limit</Label>
              <Input
                id="limit"
                type="number"
                value={config.limit || 100}
                onChange={(e) => handleConfigChange('limit', parseInt(e.target.value) || 100)}
                min="1"
                max="1000"
              />
            </div>

            <div>
              <Label htmlFor="sort-by">Sort By</Label>
              <Select
                value={config.sort_by || ''}
                onValueChange={(value) => handleConfigChange('sort_by', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="No sorting" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No sorting</SelectItem>
                  {currentDataset?.columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {config.sort_by && (
              <div>
                <Label htmlFor="sort-order">Sort Order</Label>
                <Select
                  value={config.sort_order || 'asc'}
                  onValueChange={(value) => handleConfigChange('sort_order', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">Ascending</SelectItem>
                    <SelectItem value="desc">Descending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )

      case 'text_widget':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={config.title || ''}
                onChange={(e) => handleConfigChange('title', e.target.value)}
                placeholder="Widget title"
              />
            </div>

            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={config.content || ''}
                onChange={(e) => handleConfigChange('content', e.target.value)}
                placeholder="Enter your text content..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="font-size">Font Size</Label>
              <Select
                value={config.fontSize || 'medium'}
                onValueChange={(value) => handleConfigChange('fontSize', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                  <SelectItem value="xl">Extra Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="alignment">Text Alignment</Label>
              <Select
                value={config.alignment || 'left'}
                onValueChange={(value) => handleConfigChange('alignment', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )

      default:
        return (
          <div className="text-center py-4">
            <p className="text-gray-600">No configuration options available for this component type.</p>
          </div>
        )
    }
  }

  return (
    <Card className="fixed right-4 top-4 w-80 max-h-[80vh] overflow-y-auto z-50 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Component Settings</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-6 w-6 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardTitle>
        <CardDescription>
          Configure {component.type.replace('_', ' ')} component
        </CardDescription>
      </CardHeader>
      <CardContent>
        {renderConfigFields()}
        
        <div className="mt-6 pt-4 border-t">
          <h4 className="font-medium text-sm mb-2">Position & Size</h4>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
            <div>X: {component.position?.x || 0}</div>
            <div>Y: {component.position?.y || 0}</div>
            <div>Width: {component.position?.w || 4}</div>
            <div>Height: {component.position?.h || 3}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ComponentConfigPanel

