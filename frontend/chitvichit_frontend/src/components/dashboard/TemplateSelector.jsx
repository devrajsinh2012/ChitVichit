import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Layout, BarChart3, TrendingUp, DollarSign, Users, X } from 'lucide-react'

const TemplateSelector = ({ templates, onSelectTemplate, onClose }) => {
  const getCategoryIcon = (category) => {
    const icons = {
      'Business': BarChart3,
      'Marketing': TrendingUp,
      'Finance': DollarSign,
      'Operations': Layout,
      'Customer': Users
    }
    return icons[category] || Layout
  }

  const getTemplatePreview = (template) => {
    const componentCount = template.layout?.components?.length || 0
    const componentTypes = template.layout?.components?.map(c => c.type) || []
    const uniqueTypes = [...new Set(componentTypes)]

    return {
      componentCount,
      uniqueTypes: uniqueTypes.slice(0, 3),
      hasFilters: (template.filters || []).length > 0
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Layout className="h-5 w-5" />
            <span>Dashboard Templates</span>
          </DialogTitle>
          <DialogDescription>
            Choose a template to get started quickly with pre-built dashboard layouts
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {templates.map((template) => {
            const Icon = getCategoryIcon(template.category)
            const preview = getTemplatePreview(template)

            return (
              <Card 
                key={template.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onSelectTemplate(template)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-base">
                    <Icon className="h-5 w-5 text-blue-600" />
                    <span className="truncate">{template.name}</span>
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Template Preview */}
                    <div className="bg-gray-50 rounded p-3">
                      <div className="grid grid-cols-3 gap-1 mb-2">
                        {Array.from({ length: Math.min(preview.componentCount, 6) }).map((_, i) => (
                          <div 
                            key={i} 
                            className="h-4 bg-blue-200 rounded"
                            style={{
                              gridColumn: i === 0 ? 'span 2' : 'span 1',
                              height: i === 0 ? '16px' : '12px'
                            }}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-gray-600 text-center">
                        {preview.componentCount} components
                      </div>
                    </div>

                    {/* Template Info */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Category:</span>
                        <Badge variant="secondary">{template.category}</Badge>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium">Includes:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {preview.uniqueTypes.map((type) => (
                            <Badge key={type} variant="outline" className="text-xs">
                              {type.replace('_', ' ')}
                            </Badge>
                          ))}
                          {preview.uniqueTypes.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{preview.componentCount - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {preview.hasFilters && (
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-green-600">✓</span>
                          <span className="text-xs text-gray-600">Interactive filters included</span>
                        </div>
                      )}
                    </div>

                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectTemplate(template)
                      }}
                    >
                      Use This Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {templates.length === 0 && (
          <div className="text-center py-8">
            <Layout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Templates Available
            </h3>
            <p className="text-gray-600">
              Templates are being loaded or none are currently available.
            </p>
          </div>
        )}

        {/* Custom Template Option */}
        <div className="border-t pt-4 mt-6">
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <div className="text-center">
                <Layout className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <h4 className="font-medium text-gray-900 mb-1">Start from Scratch</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Create a custom dashboard without using a template
                </p>
                <Button variant="outline" onClick={onClose}>
                  Start Blank Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TemplateSelector

