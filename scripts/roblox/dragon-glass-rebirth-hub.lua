--[[
	Dragon Glass Rebirth Hub - Root-Cause Fix (Delta Safe)
	Credits: yasan0909 in roblox
]]
loadstring([[
local CoreGui = game:GetService("CoreGui")
local Players = game:GetService("Players")
local VIM = game:GetService("VirtualInputManager")
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")

local GUI_NAME = "DragonGlassDeltaRootFix"
if CoreGui:FindFirstChild(GUI_NAME) then
	CoreGui[GUI_NAME]:Destroy()
end

local ScreenGui = Instance.new("ScreenGui")
ScreenGui.Name = GUI_NAME
ScreenGui.Parent = CoreGui
ScreenGui.ResetOnSpawn = false
ScreenGui.IgnoreGuiInset = true

local AutoLoop = false
local Busy = false
local IntervalSec = 10
local ModalWaitSec = 1.0
local LastClickTime = 0

-- Exact raw pixel targets captured from user tap (nil until locked)
local RawSideTap = nil   -- Vector2
local RawModalTap = nil  -- Vector2
local CaptureMode = nil  -- "side" | "modal" | nil

-- Glass Panel (unchanged Delta-safe style)
local Panel = Instance.new("Frame")
Panel.Name = "GlassPanel"
Panel.Size = UDim2.new(0, 268, 0, 368)
Panel.Position = UDim2.new(0.5, -134, 0.5, -184)
Panel.BackgroundColor3 = Color3.fromRGB(24, 28, 40)
Panel.BackgroundTransparency = 0.18
Panel.BorderSizePixel = 0
Panel.Active = true
Panel.Parent = ScreenGui
Instance.new("UICorner", Panel).CornerRadius = UDim.new(0, 14)

local Header = Instance.new("Frame")
Header.Size = UDim2.new(1, 0, 0, 40)
Header.BackgroundColor3 = Color3.fromRGB(38, 45, 66)
Header.BackgroundTransparency = 0.08
Header.BorderSizePixel = 0
Header.Active = true
Header.Parent = Panel
Instance.new("UICorner", Header).CornerRadius = UDim.new(0, 14)

local Title = Instance.new("TextLabel")
Title.Size = UDim2.new(1, -96, 1, 0)
Title.Position = UDim2.new(0, 12, 0, 0)
Title.BackgroundTransparency = 1
Title.Text = "REBIRTH HUB FIX"
Title.TextColor3 = Color3.fromRGB(245, 248, 255)
Title.Font = Enum.Font.SourceSansBold
Title.TextSize = 18
Title.TextXAlignment = Enum.TextXAlignment.Left
Title.Parent = Header

local MinBtn = Instance.new("TextButton")
MinBtn.Size = UDim2.new(0, 32, 0, 28)
MinBtn.Position = UDim2.new(1, -74, 0.5, -14)
MinBtn.BackgroundColor3 = Color3.fromRGB(75, 88, 125)
MinBtn.Text = "-"
MinBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
MinBtn.Font = Enum.Font.SourceSansBold
MinBtn.TextSize = 22
MinBtn.Parent = Header
Instance.new("UICorner", MinBtn).CornerRadius = UDim.new(0, 8)

local CloseBtn = Instance.new("TextButton")
CloseBtn.Size = UDim2.new(0, 32, 0, 28)
CloseBtn.Position = UDim2.new(1, -38, 0.5, -14)
CloseBtn.BackgroundColor3 = Color3.fromRGB(220, 70, 80)
CloseBtn.Text = "X"
CloseBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
CloseBtn.Font = Enum.Font.SourceSansBold
CloseBtn.TextSize = 18
CloseBtn.Parent = Header
Instance.new("UICorner", CloseBtn).CornerRadius = UDim.new(0, 8)

local Bubble = Instance.new("TextButton")
Bubble.Name = "FloatingBubble"
Bubble.Size = UDim2.new(0, 62, 0, 62)
Bubble.Position = UDim2.new(0.84, 0, 0.22, 0)
Bubble.BackgroundColor3 = Color3.fromRGB(32, 38, 56)
Bubble.BackgroundTransparency = 0.1
Bubble.Text = "R"
Bubble.TextColor3 = Color3.fromRGB(120, 210, 255)
Bubble.Font = Enum.Font.SourceSansBold
Bubble.TextSize = 28
Bubble.Visible = false
Bubble.Active = true
Bubble.Parent = ScreenGui
Instance.new("UICorner", Bubble).CornerRadius = UDim.new(0, 31)

local function makeBtn(text, color, y, h, size, x, w)
	local b = Instance.new("TextButton")
	b.Size = w or UDim2.new(1, -24, 0, h)
	b.Position = x or UDim2.new(0, 12, 0, y)
	b.BackgroundColor3 = color
	b.Text = text
	b.TextColor3 = Color3.fromRGB(255, 255, 255)
	b.Font = Enum.Font.SourceSansBold
	b.TextSize = size or 17
	b.AutoButtonColor = true
	b.Parent = Panel
	Instance.new("UICorner", b).CornerRadius = UDim.new(0, 10)
	return b
end

local OnceBtn = makeBtn("Rebirth Once", Color3.fromRGB(46, 204, 113), 50, 38, 17)
local AutoBtn = makeBtn("Auto Rebirth (10s)", Color3.fromRGB(52, 152, 219), 94, 38, 17)
local StopBtn = makeBtn("Stop Auto", Color3.fromRGB(231, 76, 60), 138, 34, 16)

local LockSideBtn = makeBtn(
	"1) Lock Side",
	Color3.fromRGB(142, 68, 173),
	180,
	34,
	14,
	UDim2.new(0, 12, 0, 180),
	UDim2.new(0.5, -16, 0, 34)
)
local LockModalBtn = makeBtn(
	"2) Lock Modal",
	Color3.fromRGB(230, 126, 34),
	180,
	34,
	14,
	UDim2.new(0.5, 4, 0, 180),
	UDim2.new(0.5, -16, 0, 34)
)

local ScanBtn = makeBtn(
	"Scan Left UI",
	Color3.fromRGB(52, 73, 94),
	220,
	30,
	14,
	UDim2.new(0, 12, 0, 220),
	UDim2.new(0.5, -16, 0, 30)
)
local ClearLockBtn = makeBtn(
	"Clear Locks",
	Color3.fromRGB(85, 95, 115),
	220,
	30,
	14,
	UDim2.new(0.5, 4, 0, 220),
	UDim2.new(0.5, -16, 0, 30)
)

local IntervalLbl = Instance.new("TextLabel")
IntervalLbl.Size = UDim2.new(0.54, 0, 0, 34)
IntervalLbl.Position = UDim2.new(0, 12, 0, 258)
IntervalLbl.BackgroundColor3 = Color3.fromRGB(42, 48, 68)
IntervalLbl.Text = "Interval: 10s"
IntervalLbl.TextColor3 = Color3.fromRGB(240, 245, 255)
IntervalLbl.Font = Enum.Font.SourceSansBold
IntervalLbl.TextSize = 16
IntervalLbl.Parent = Panel
Instance.new("UICorner", IntervalLbl).CornerRadius = UDim.new(0, 8)

local MinusBtn = Instance.new("TextButton")
MinusBtn.Size = UDim2.new(0, 42, 0, 34)
MinusBtn.Position = UDim2.new(0.58, 0, 0, 258)
MinusBtn.BackgroundColor3 = Color3.fromRGB(70, 80, 110)
MinusBtn.Text = "-"
MinusBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
MinusBtn.Font = Enum.Font.SourceSansBold
MinusBtn.TextSize = 22
MinusBtn.Parent = Panel
Instance.new("UICorner", MinusBtn).CornerRadius = UDim.new(0, 8)

local PlusBtn = Instance.new("TextButton")
PlusBtn.Size = UDim2.new(0, 42, 0, 34)
PlusBtn.Position = UDim2.new(1, -54, 0, 258)
PlusBtn.BackgroundColor3 = Color3.fromRGB(70, 80, 110)
PlusBtn.Text = "+"
PlusBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
PlusBtn.Font = Enum.Font.SourceSansBold
PlusBtn.TextSize = 22
PlusBtn.Parent = Panel
Instance.new("UICorner", PlusBtn).CornerRadius = UDim.new(0, 8)

local StatusLbl = Instance.new("TextLabel")
StatusLbl.Size = UDim2.new(1, -24, 0, 62)
StatusLbl.Position = UDim2.new(0, 12, 0, 298)
StatusLbl.BackgroundColor3 = Color3.fromRGB(16, 20, 30)
StatusLbl.Text = "yasan0909 in roblox | Lock Side & Modal first"
StatusLbl.TextColor3 = Color3.fromRGB(175, 235, 205)
StatusLbl.Font = Enum.Font.SourceSansBold
StatusLbl.TextSize = 13
StatusLbl.TextWrapped = true
StatusLbl.Parent = Panel
Instance.new("UICorner", StatusLbl).CornerRadius = UDim.new(0, 8)

-- Drag helper (Mouse + Touch)
local function makeDraggable(handle, target)
	local dragging = false
	local dragInput, dragStart, startPos

	handle.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = true
			dragInput = input
			dragStart = input.Position
			startPos = target.Position
		end
	end)

	handle.InputChanged:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch then
			dragInput = input
		end
	end)

	UserInputService.InputChanged:Connect(function(input)
		if dragging and input == dragInput then
			local delta = input.Position - dragStart
			local s = ScreenGui.AbsoluteSize
			local sz = target.AbsoluteSize
			local x = math.clamp(startPos.X.Offset + delta.X, 0, math.max(0, s.X - sz.X))
			local y = math.clamp(startPos.Y.Offset + delta.Y, 0, math.max(0, s.Y - sz.Y))
			target.Position = UDim2.new(0, x, 0, y)
		end
	end)

	UserInputService.InputEnded:Connect(function(input)
		if input == dragInput then
			dragging = false
			dragInput = nil
		end
	end)
end

makeDraggable(Header, Panel)
makeDraggable(Bubble, Bubble)

local function isInsideGui(pos, guiObj)
	if not guiObj or not guiObj.Visible then return false end
	local p, s = guiObj.AbsolutePosition, guiObj.AbsoluteSize
	return pos.X >= p.X and pos.X <= (p.X + s.X) and pos.Y >= p.Y and pos.Y <= (p.Y + s.Y)
end

-- FIXED: Removed 'or gameProcessed' so taps on game buttons (Rebirth / Rebirth!) are captured
UserInputService.InputBegan:Connect(function(input)
	if not CaptureMode then return end
	if input.UserInputType == Enum.UserInputType.Touch or input.UserInputType == Enum.UserInputType.MouseButton1 then
		local pos = Vector2.new(input.Position.X, input.Position.Y)
		if isInsideGui(pos, Panel) or isInsideGui(pos, Bubble) then
			return
		end
		if CaptureMode == "side" then
			RawSideTap = pos
			LockSideBtn.Text = "Side Locked ✓"
			StatusLbl.Text = string.format("Side: (%d, %d)", math.floor(pos.X), math.floor(pos.Y))
		elseif CaptureMode == "modal" then
			RawModalTap = pos
			LockModalBtn.Text = "Modal Locked ✓"
			StatusLbl.Text = string.format("Modal: (%d, %d)", math.floor(pos.X), math.floor(pos.Y))
		end
		CaptureMode = nil
	end
end)

local function tapRaw(pos)
	if not pos then return false end
	local now = os.clock()
	if (now - LastClickTime) < 0.35 then return false end
	LastClickTime = now

	pcall(function()
		VIM:SendMouseButtonEvent(pos.X, pos.Y, 0, true, game, 1)
		task.wait(0.05)
		VIM:SendMouseButtonEvent(pos.X, pos.Y, 0, false, game, 1)
	end)
	return true
end

local function scanLeftUI()
	local lp = Players.LocalPlayer
	local pg = lp and lp:FindFirstChild("PlayerGui")
	if not pg then
		StatusLbl.Text = "PlayerGui not found"
		return
	end
	local screen = ScreenGui.AbsoluteSize
	local found = {}
	for _, obj in ipairs(pg:GetDescendants()) do
		if obj:IsA("GuiButton") and obj.Visible then
			local p, sz = obj.AbsolutePosition, obj.AbsoluteSize
			if p.X < screen.X * 0.30 and sz.X >= 16 and sz.Y >= 16 then
				local name = obj.Name
				table.insert(found, string.format("%s(%d,%d)", name, math.floor(p.X + sz.X/2), math.floor(p.Y + sz.Y/2)))
			end
		end
	end
	if #found == 0 then
		StatusLbl.Text = "No left GuiButtons found (Image/Custom UI)"
	else
		StatusLbl.Text = table.concat(found, " | ")
	end
	print("[DragonRebirth Scan]:", table.concat(found, ", "))
end

local function doRebirthOnce()
	if Busy then return end
	Busy = true

	if not RawSideTap then
		StatusLbl.Text = "Tap '1) Lock Side' then touch Rebirth on left!"
		Busy = false
		return
	end

	StatusLbl.Text = "Tapping Side Rebirth..."
	tapRaw(RawSideTap)
	task.wait(ModalWaitSec)

	if RawModalTap then
		StatusLbl.Text = "Tapping Modal Rebirth!..."
		tapRaw(RawModalTap)
		StatusLbl.Text = "Done | yasan0909 in roblox"
	else
		StatusLbl.Text = "Side tapped. Lock Modal for step 2."
	end

	Busy = false
end

local function refreshInterval()
	IntervalLbl.Text = "Interval: " .. IntervalSec .. "s"
	if not AutoLoop then
		AutoBtn.Text = "Auto Rebirth (" .. IntervalSec .. "s)"
	end
end

LockSideBtn.MouseButton1Click:Connect(function()
	CaptureMode = "side"
	StatusLbl.Text = "Now touch LEFT Rebirth button (outside panel)..."
end)

LockModalBtn.MouseButton1Click:Connect(function()
	CaptureMode = "modal"
	StatusLbl.Text = "Open modal, then touch red Rebirth! button..."
end)

ScanBtn.MouseButton1Click:Connect(scanLeftUI)

ClearLockBtn.MouseButton1Click:Connect(function()
	RawSideTap = nil
	RawModalTap = nil
	CaptureMode = nil
	LockSideBtn.Text = "1) Lock Side"
	LockModalBtn.Text = "2) Lock Modal"
	StatusLbl.Text = "Locks cleared"
end)

MinusBtn.MouseButton1Click:Connect(function()
	IntervalSec = math.max(5, IntervalSec - 1)
	refreshInterval()
end)

PlusBtn.MouseButton1Click:Connect(function()
	IntervalSec = math.min(60, IntervalSec + 1)
	refreshInterval()
end)

OnceBtn.MouseButton1Click:Connect(function()
	task.spawn(doRebirthOnce)
end)

AutoBtn.MouseButton1Click:Connect(function()
	if AutoLoop then return end
	if not RawSideTap then
		StatusLbl.Text = "Lock Side first before Auto!"
		return
	end
	AutoLoop = true
	AutoBtn.Text = "Auto Running..."
	AutoBtn.BackgroundColor3 = Color3.fromRGB(39, 174, 96)
	task.spawn(function()
		while AutoLoop do
			doRebirthOnce()
			for i = IntervalSec, 1, -1 do
				if not AutoLoop then break end
				StatusLbl.Text = "Next in " .. i .. "s | yasan0909 in roblox"
				task.wait(1)
			end
		end
		AutoBtn.BackgroundColor3 = Color3.fromRGB(52, 152, 219)
		refreshInterval()
		StatusLbl.Text = "Stopped | yasan0909 in roblox"
	end)
end)

StopBtn.MouseButton1Click:Connect(function()
	AutoLoop = false
	AutoBtn.BackgroundColor3 = Color3.fromRGB(52, 152, 219)
	refreshInterval()
	StatusLbl.Text = "Stopped | yasan0909 in roblox"
end)

MinBtn.MouseButton1Click:Connect(function()
	Panel.Visible = false
	Bubble.Visible = true
end)

Bubble.MouseButton1Click:Connect(function()
	Bubble.Visible = false
	Panel.Visible = true
end)

CloseBtn.MouseButton1Click:Connect(function()
	AutoLoop = false
	ScreenGui:Destroy()
end)
]])()
