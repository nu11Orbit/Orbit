"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { CalendarIcon, X, Filter, Clock, AlertTriangle, CheckCircle2, CalendarDays } from "lucide-react"
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, addDays, subDays } from "date-fns"
import type { TaskFilter } from "@/models/task"
import { AdvancedSearch } from "./advanced-search"

interface TaskFiltersProps {
  filters: TaskFilter
  onFiltersChange: (filters: TaskFilter) => void
  taskCounts?: {
    total: number
    pending: number
    completed: number
    overdue: number
    dueToday: number
    highPriority: number
  }
}

export function TaskFilters({ filters, onFiltersChange, taskCounts }: TaskFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showDateFilters, setShowDateFilters] = useState(false)

  const updateFilter = (key: keyof TaskFilter, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const clearAllFilters = () => {
    onFiltersChange({
      status: "all",
      priority: "all",
      search: "",
      dateFrom: undefined,
      dateTo: undefined,
    })
    setShowDateFilters(false)
  }

  const clearDateFilters = () => {
    onFiltersChange({
      ...filters,
      dateFrom: undefined,
      dateTo: undefined,
    })
    setShowDateFilters(false)
  }

  // Quick filter presets
  const applyQuickFilter = (preset: string) => {
    const today = new Date()
    const startToday = startOfDay(today)
    const endToday = endOfDay(today)

    switch (preset) {
      case "today":
        onFiltersChange({
          ...filters,
          dateFrom: startToday,
          dateTo: endToday,
          status: "pending",
        })
        break
      case "overdue":
        onFiltersChange({
          ...filters,
          dateTo: subDays(startToday, 1),
          status: "pending",
        })
        break
      case "thisWeek":
        onFiltersChange({
          ...filters,
          dateFrom: startOfWeek(today),
          dateTo: endOfWeek(today),
        })
        break
      case "highPriority":
        onFiltersChange({
          ...filters,
          priority: "high",
          status: "pending",
        })
        break
      case "completed":
        onFiltersChange({
          ...filters,
          status: "completed",
        })
        break
      case "upcoming":
        onFiltersChange({
          ...filters,
          dateFrom: addDays(startToday, 1),
          dateTo: addDays(startToday, 7),
          status: "pending",
        })
        break
    }
  }

  // Count active filters
  const activeFiltersCount = [
    filters.status !== "all" ? 1 : 0,
    filters.priority !== "all" ? 1 : 0,
    filters.search ? 1 : 0,
    filters.dateFrom || filters.dateTo ? 1 : 0,
  ].reduce((sum, count) => sum + count, 0)

  return (
    <div className="space-y-4 mb-6">
      {/* Enhanced Search */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Search Tasks</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <AdvancedSearch filters={filters} onFiltersChange={onFiltersChange} />
        </CardContent>
      </Card>

      {/* Quick Filter Presets */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Quick Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => applyQuickFilter("today")} className="gap-2 text-xs">
              <Clock className="h-3 w-3" />
              Due Today
              {taskCounts?.dueToday ? (
                <Badge variant="secondary" className="text-xs px-1">
                  {taskCounts.dueToday}
                </Badge>
              ) : null}
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyQuickFilter("overdue")} className="gap-2 text-xs">
              <AlertTriangle className="h-3 w-3" />
              Overdue
              {taskCounts?.overdue ? (
                <Badge variant="destructive" className="text-xs px-1">
                  {taskCounts.overdue}
                </Badge>
              ) : null}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyQuickFilter("highPriority")}
              className="gap-2 text-xs"
            >
              High Priority
              {taskCounts?.highPriority ? (
                <Badge variant="secondary" className="text-xs px-1">
                  {taskCounts.highPriority}
                </Badge>
              ) : null}
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyQuickFilter("thisWeek")} className="gap-2 text-xs">
              <CalendarDays className="h-3 w-3" />
              This Week
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyQuickFilter("upcoming")} className="gap-2 text-xs">
              Upcoming
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyQuickFilter("completed")} className="gap-2 text-xs">
              <CheckCircle2 className="h-3 w-3" />
              Completed
              {taskCounts?.completed ? (
                <Badge variant="secondary" className="text-xs px-1">
                  {taskCounts.completed}
                </Badge>
              ) : null}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {activeFiltersCount} active
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowAdvanced(!showAdvanced)} className="text-xs">
                {showAdvanced ? "Simple" : "Advanced"}
              </Button>
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs gap-1">
                  <X className="h-3 w-3" />
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status Filter */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select value={filters.status || "all"} onValueChange={(value : any) => updateFilter("status", value)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks ({taskCounts?.total || 0})</SelectItem>
                  <SelectItem value="pending">Pending ({taskCounts?.pending || 0})</SelectItem>
                  <SelectItem value="completed">Completed ({taskCounts?.completed || 0})</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority Filter */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Priority</Label>
              <Select value={filters.priority || "all"} onValueChange={(value : any) => updateFilter("priority", value)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Range Filter */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Date Range</Label>
              <Popover open={showDateFilters} onOpenChange={setShowDateFilters}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal h-9 bg-transparent">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom || filters.dateTo
                      ? `${filters.dateFrom ? format(filters.dateFrom, "MMM d") : "Start"} - ${
                          filters.dateTo ? format(filters.dateTo, "MMM d") : "End"
                        }`
                      : "Select dates"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="p-4 space-y-4">
                    <div>
                      <Label className="text-sm font-medium">From Date</Label>
                      <Calendar
                        mode="single"
                        selected={filters.dateFrom}
                        onSelect={(date : any) => updateFilter("dateFrom", date)}
                        className="mt-2"
                      />
                    </div>
                    <Separator />
                    <div>
                      <Label className="text-sm font-medium">To Date</Label>
                      <Calendar
                        mode="single"
                        selected={filters.dateTo}
                        onSelect={(date : any) => updateFilter("dateTo", date)}
                        className="mt-2"
                      />
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" size="sm" onClick={clearDateFilters}>
                        <X className="h-4 w-4 mr-1" />
                        Clear
                      </Button>
                      <Button size="sm" onClick={() => setShowDateFilters(false)}>
                        Apply
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvanced && (
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Created</Label>
                  <Select defaultValue="any">
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This week</SelectItem>
                      <SelectItem value="month">This month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Sort by</Label>
                  <Select defaultValue="created">
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created">Date created</SelectItem>
                      <SelectItem value="due">Due date</SelectItem>
                      <SelectItem value="priority">Priority</SelectItem>
                      <SelectItem value="title">Title</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Order</Label>
                  <Select defaultValue="desc">
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Newest first</SelectItem>
                      <SelectItem value="asc">Oldest first</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-muted-foreground">Active filters:</span>
                {filters.status !== "all" && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    Status: {filters.status}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("status", "all")} />
                  </Badge>
                )}
                {filters.priority !== "all" && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    Priority: {filters.priority}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("priority", "all")} />
                  </Badge>
                )}
                {filters.search && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    Search: "{filters.search}"
                    <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("search", "")} />
                  </Badge>
                )}
                {(filters.dateFrom || filters.dateTo) && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    Date: {filters.dateFrom ? format(filters.dateFrom, "MMM d") : "Start"} -{" "}
                    {filters.dateTo ? format(filters.dateTo, "MMM d") : "End"}
                    <X className="h-3 w-3 cursor-pointer" onClick={clearDateFilters} />
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}