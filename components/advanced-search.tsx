"use client"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { Search, X, Clock, Keyboard } from "lucide-react"
import type { TaskFilter } from "@/models/task"

interface AdvancedSearchProps {
  filters: TaskFilter
  onFiltersChange: (filters: TaskFilter) => void
  onSearchSuggestion?: (suggestion: string) => void
}

export function AdvancedSearch({ filters, onFiltersChange, onSearchSuggestion }: AdvancedSearchProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("pastel-search-history")
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved))
      } catch (error) {
        console.error("Error loading search history:", error)
      }
    }
  }, [])

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      onFiltersChange({ ...filters, search: searchValue })
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [searchValue])

  // Generate search suggestions
  useEffect(() => {
    if (searchValue.length > 0) {
      const filtered = searchHistory
        .filter((item) => item.toLowerCase().includes(searchValue.toLowerCase()) && item !== searchValue)
        .slice(0, 5)
      setSuggestions(filtered)
    } else {
      setSuggestions(searchHistory.slice(0, 5))
    }
  }, [searchValue, searchHistory])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
      // Escape to clear search
      if (e.key === "Escape" && document.activeElement === searchInputRef.current) {
        setSearchValue("")
        searchInputRef.current?.blur()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleSearchSubmit = (value: string) => {
    if (value.trim() && !searchHistory.includes(value.trim())) {
      const newHistory = [value.trim(), ...searchHistory.slice(0, 9)] // Keep last 10 searches
      setSearchHistory(newHistory)
      localStorage.setItem("pastel-search-history", JSON.stringify(newHistory))
    }
    setShowSuggestions(false)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSearchValue(suggestion)
    handleSearchSubmit(suggestion)
    onSearchSuggestion?.(suggestion)
  }

  const clearSearchHistory = () => {
    setSearchHistory([])
    localStorage.removeItem("pastel-search-history")
    setSuggestions([])
  }

  const removeFromHistory = (item: string) => {
    const newHistory = searchHistory.filter((h) => h !== item)
    setSearchHistory(newHistory)
    localStorage.setItem("pastel-search-history", JSON.stringify(newHistory))
  }

  return (
    <div className="relative">
      <Popover open={showSuggestions} onOpenChange={setShowSuggestions}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              placeholder="Search tasks... (Ctrl+K)"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearchSubmit(searchValue)
                }
              }}
              className="pl-9 pr-20 h-10"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
              {searchValue && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchValue("")}
                  className="h-6 w-6 p-0 hover:bg-muted"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
              <Badge variant="outline" className="text-xs px-1 py-0 h-5">
                <Keyboard className="h-2 w-2 mr-1" />
                ⌘K
              </Badge>
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0" align="start">
          <Command>
            <CommandList>
              {suggestions.length > 0 ? (
                <>
                  <CommandGroup heading="Recent Searches">
                    {suggestions.map((suggestion, index) => (
                      <CommandItem
                        key={index}
                        onSelect={() => handleSuggestionClick(suggestion)}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span>{suggestion}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeFromHistory(suggestion)
                          }}
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  {searchHistory.length > 0 && (
                    <div className="p-2 border-t">
                      <Button variant="ghost" size="sm" onClick={clearSearchHistory} className="w-full text-xs">
                        Clear search history
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <CommandEmpty>
                  <div className="text-center py-4">
                    <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No recent searches</p>
                    <p className="text-xs text-muted-foreground mt-1">Start typing to search your tasks</p>
                  </div>
                </CommandEmpty>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Search Tips */}
      {searchValue.length === 0 && (
        <Card className="mt-2">
          <CardContent className="p-3">
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium mb-2">Search Tips:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>• Search in titles and descriptions</div>
                <div>• Use quotes for exact phrases</div>
                <div>• Combine with filters for better results</div>
                <div>• Press Ctrl+K to focus search</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}